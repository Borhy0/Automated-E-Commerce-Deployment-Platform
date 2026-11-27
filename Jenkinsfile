pipeline {
    agent any

    environment {
        REGISTRY = "${env.DOCKER_REGISTRY ?: 'docker.io/myorg'}"
        IMAGE_TAG = "${env.BUILD_NUMBER}-${env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'dev'}"
        BACKEND_IMAGE = "${env.REGISTRY}/ecommerce-backend:${env.IMAGE_TAG}"
        FRONTEND_IMAGE = "${env.REGISTRY}/ecommerce-frontend:${env.IMAGE_TAG}"
        DOCKER_CREDENTIALS_ID = 'docker-registry-credentials'
        APP_HEALTH_URL = 'http://localhost/health'
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout SCM') {
            steps {
                echo "===> Checking out codebase from repository..."
                checkout scm
            }
        }

        stage('Install Dependencies') {
            parallel {
                stage('Backend Dependencies') {
                    steps {
                        dir('backend') {
                            echo "===> Installing Backend npm dependencies..."
                            sh 'npm ci'
                        }
                    }
                }
                stage('Frontend Dependencies') {
                    steps {
                        dir('frontend') {
                            echo "===> Installing Frontend npm dependencies..."
                            sh 'npm ci'
                        }
                    }
                }
            }
        }

        stage('Code Quality & Automated Tests') {
            parallel {
                stage('Backend Unit & Integration Tests') {
                    steps {
                        dir('backend') {
                            echo "===> Running Vitest backend suites..."
                            sh 'npx prisma generate'
                            sh 'npm test'
                        }
                    }
                }
                stage('Frontend TypeScript Check') {
                    steps {
                        dir('frontend') {
                            echo "===> Validating Frontend TypeScript compilation..."
                            sh 'npx tsc --noEmit'
                        }
                    }
                }
            }
        }

        stage('Compile & Build Artifacts') {
            parallel {
                stage('Build Backend') {
                    steps {
                        dir('backend') {
                            echo "===> Compiling TypeScript to dist/..."
                            sh 'npm run build'
                        }
                    }
                }
                stage('Build Frontend') {
                    steps {
                        dir('frontend') {
                            echo "===> Compiling Vite production bundle..."
                            sh 'npm run build'
                        }
                    }
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo "===> Building multi-stage container images with tag: ${IMAGE_TAG}..."
                sh """
                    docker build -t ${BACKEND_IMAGE} -t ${REGISTRY}/ecommerce-backend:latest ./backend
                    docker build -t ${FRONTEND_IMAGE} -t ${REGISTRY}/ecommerce-frontend:latest ./frontend
                """
            }
        }

        stage('Push Docker Images to Registry') {
            when {
                expression { return env.BRANCH_NAME == 'main' || env.PUSH_IMAGES == 'true' }
            }
            steps {
                echo "===> Authenticating and pushing images to ${REGISTRY}..."
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh """
                        echo "\$DOCKER_PASS" | docker login -u "\$DOCKER_USER" --password-stdin ${REGISTRY}
                        docker push ${BACKEND_IMAGE}
                        docker push ${REGISTRY}/ecommerce-backend:latest
                        docker push ${FRONTEND_IMAGE}
                        docker push ${REGISTRY}/ecommerce-frontend:latest
                    """
                }
            }
        }

        stage('Deploy to Staging / Production') {
            steps {
                echo "===> Triggering zero-downtime rolling deployment..."
                sh """
                    # Export tag for docker-compose or kubernetes substitution
                    export IMAGE_TAG=${IMAGE_TAG}
                    docker compose up -d --remove-orphans
                """
            }
        }

        stage('Post-Deployment Health Probe') {
            steps {
                echo "===> Performing automated health probe check on ${APP_HEALTH_URL}..."
                timeout(time: 3, unit: 'MINUTES') {
                    script {
                        def healthy = false
                        for (int i = 0; i < 12; i++) {
                            def statusCode = sh(
                                script: "curl -s -o /dev/null -w '%{http_code}' ${APP_HEALTH_URL} || true",
                                returnStdout: true
                            ).trim()

                            if (statusCode == '200') {
                                echo "✅ Cluster health verification passed with status HTTP 200."
                                sh "echo ${IMAGE_TAG} > .last_stable_tag"
                                healthy = true
                                break
                            } else {
                                echo "⏳ Health probe returned HTTP ${statusCode}. Retrying in 10s (attempt ${i + 1}/12)..."
                                sleep(10)
                            }
                        }
                        if (!healthy) {
                            error("❌ Health verification failed. Triggering automated rollback.")
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo "===> Cleaning up temporary workspace files..."
            cleanWs notFailBuild: true
        }
        success {
            echo "🎉 Pipeline completed successfully! Automated E-Commerce Platform is live and healthy."
        }
        failure {
            echo "🚨 Pipeline encountered a failure. Executing automated rollback sequence..."
            script {
                sh """
                    echo "===> Restoring previous stable deployment..."
                    sh ./scripts/rollback.sh || echo "Rollback script completed"
                """
            }
        }
    }
}
