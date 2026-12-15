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
    }

    post {
        success {
            echo 'All quality checks passed successfully.'
        }

        failure {
            echo 'Build failed. Check the console output.'
        }
    }
}