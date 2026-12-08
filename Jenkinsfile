
pipeline {
    agent any

    environment {
        REGISTRY = 'docker.io/borhy'
    }

    options {
        skipDefaultCheckout(true)
        timeout(time: 40, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    stages {

        stage('Checkout Source') {
            steps {
                checkout scm
            }
        }

        
    stage('Prepare Image Tag') {
        steps {
            script {
                def commitHash = sh(
                    script: 'git rev-parse --short HEAD',
                    returnStdout: true
                ).trim()

                env.IMAGE_TAG = "${env.BUILD_NUMBER}-${commitHash}"
                env.BACKEND_IMAGE = "${env.REGISTRY}/ecommerce-backend:${env.IMAGE_TAG}"
                env.FRONTEND_IMAGE = "${env.REGISTRY}/ecommerce-frontend:${env.IMAGE_TAG}"

                echo "Image tag: ${env.IMAGE_TAG}"
                echo "Backend image: ${env.BACKEND_IMAGE}"
                echo "Frontend image: ${env.FRONTEND_IMAGE}"
            }
        }
    }


        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build \
                      -t "$BACKEND_IMAGE" \
                      -t "$REGISTRY/ecommerce-backend:latest" \
                      ./backend

                    docker build \
                      -t "$FRONTEND_IMAGE" \
                      -t "$REGISTRY/ecommerce-frontend:latest" \
                      ./frontend
                '''
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docker-registry-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        set +x
                        export DOCKER_CONFIG=$(mktemp -d)
                        trap 'docker logout >/dev/null 2>&1 || true; rm -rf "$DOCKER_CONFIG"' EXIT

                        printf '%s' "$DOCKER_PASS" | docker login \
                          -u "$DOCKER_USER" \
                          --password-stdin

                        docker push "$BACKEND_IMAGE"
                        docker push "$REGISTRY/ecommerce-backend:latest"

                        docker push "$FRONTEND_IMAGE"
                        docker push "$REGISTRY/ecommerce-frontend:latest"
                    '''
                }
            }
        }

        stage('Deploy to AWS EC2') {
            steps {
                withCredentials([
                    string(credentialsId: 'aws-database-url', variable: 'DATABASE_URL'),
                    string(credentialsId: 'app-jwt-secret', variable: 'JWT_SECRET'),
                    string(credentialsId: 'app-admin-email', variable: 'ADMIN_EMAIL'),
                    string(credentialsId: 'app-admin-password', variable: 'ADMIN_PASSWORD'),
                    string(credentialsId: 'app-customer-password', variable: 'CUSTOMER_PASSWORD')
                ]) {
                    sshagent(credentials: ['aws-ec2-ssh']) {
                        sh '''
                            set +x

                            export ANSIBLE_CONFIG="$WORKSPACE/infrastructure/ansible/ansible.cfg"

                            ansible-playbook \
                              -i infrastructure/ansible/inventory.ini \
                              infrastructure/ansible/playbooks/03-deploy.yml \
                              -e "image_tag=$IMAGE_TAG"
                        '''
                    }
                }
            }
        }
    }

    post {
        success {
            echo "Deployment completed successfully: ${IMAGE_TAG}"
        }

        failure {
            echo "Deployment failed. Check Jenkins Console Output."
        }

        cleanup {
            cleanWs notFailBuild: true
        }
    }
}
