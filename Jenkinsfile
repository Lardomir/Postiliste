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
                checkout scm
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