pipeline {
    agent any

    environment {
        IMAGE_NAME = 'deployflow-website'
        CONTAINER_NAME = 'deployflow-website'
        HOST_PORT = '8000'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate files') {
            steps {
                sh 'test -s index.html && test -s styles.css && test -s Dockerfile && test -s nginx.conf'
            }
        }

        stage('Build Docker image') {
            steps {
                sh 'docker build --pull -t ${IMAGE_NAME}:${BUILD_NUMBER} .'
            }
        }

        stage('Deploy container') {
            steps {
                sh '''
                    docker rm -f ${CONTAINER_NAME} 2>/dev/null || true
                    docker run -d --name ${CONTAINER_NAME} --restart unless-stopped -p ${HOST_PORT}:80 ${IMAGE_NAME}:${BUILD_NUMBER}
                '''
            }
        }

        stage('Verify deployment') {
            steps {
                sh '''
                    for attempt in $(seq 1 15); do
                      if curl --fail --silent http://127.0.0.1:${HOST_PORT}/health; then
                        echo "Website is responding successfully."
                        exit 0
                      fi
                      sleep 2
                    done
                    docker logs ${CONTAINER_NAME} || true
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Deployment complete: http://<EC2-PUBLIC-IP>:8000'
        }
        failure {
            echo 'Pipeline failed. Check the stage logs.'
        }
    }
}
