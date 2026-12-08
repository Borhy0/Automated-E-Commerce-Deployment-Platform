FROM jenkins/jenkins:lts

USER root

# Add Docker CLI from the official Docker image
COPY --from=docker:cli /usr/local/bin/docker /usr/local/bin/docker

# Install Ansible and SSH tools for AWS deployment
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    ansible \
    openssh-client \
    rsync \
    git && \
    rm -rf /var/lib/apt/lists/*

USER jenkins
