pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        CI = 'true'
        HUSKY = '0'
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    stages {
        stage('Checkout') {
            steps {
                deleteDir()

                script {
                    def scmVars = checkout scm
                    env.DEPLOY_BRANCH = scmVars.GIT_BRANCH
                    echo "Checked out branch: ${env.DEPLOY_BRANCH}"
                }
            }
        }

        stage('Install dependencies') {
            steps {
                sh 'node --version'
                sh 'npm --version'
                sh 'npm ci'
            }
        }

        stage('Quality Gate') {
            steps {
                sh 'npm run quality'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    docker build \
                        --target runtime \
                        -t postiliste:ci-${BUILD_NUMBER} \
                        -f docker/webapp/Dockerfile .
                '''
            }
        }

        stage('Build Test Image') {
            steps {
                sh '''
                    docker build \
                        --target test \
                        -t postiliste:test-${BUILD_NUMBER} \
                        -f docker/webapp/Dockerfile .
                '''
            }
        }

        stage('Container Tests') {
            steps {
                sh 'docker run --rm postiliste:test-${BUILD_NUMBER}'
            }
        }

        stage('Deploy') {
            when {
                expression {
                    env.DEPLOY_BRANCH == 'origin/main'
                }
            }

            steps {
                sh '''
                    set -eu

                    export APP_IMAGE="postiliste:ci-${BUILD_NUMBER}"

                    docker compose up -d \
                        --no-build \
                        --wait \
                        --wait-timeout 120 \
                        app db smtp4dev
                '''
            }
        }

        stage('Verify Deployment') {
            when {
                expression {
                    env.DEPLOY_BRANCH == 'origin/main'
                }
            }

            steps {
                sh '''
                    set -eu

                    export APP_IMAGE="postiliste:ci-${BUILD_NUMBER}"

                    docker compose ps

                    CONTAINER_ID=$(docker compose ps -q app)

                    test -n "$CONTAINER_ID"

                    ACTUAL_IMAGE=$(docker inspect \
                        --format '{{.Config.Image}}' "$CONTAINER_ID")

                    test "$ACTUAL_IMAGE" = "$APP_IMAGE"

                    docker compose exec -T app node -e "
                        fetch('http://127.0.0.1:3000/shopping-lists')
                            .then(r => process.exit(r.ok ? 0 : 1))
                            .catch(() => process.exit(1))
                    "

                    docker tag "$APP_IMAGE" postiliste:latest

                    echo "Deployment successfully verified."
                '''
            }
        }
    }

    post {
        success {
            echo 'All quality checks and container tests passed.'
        }

        failure {
            echo 'Build failed. Check the console output.'
        }
    }
}