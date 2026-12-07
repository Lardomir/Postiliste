pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timeout(time: 25, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '15'))
        timestamps()
    }
    triggers { pollSCM('H/5 * * * *') }
    parameters {
        string(name: 'DEPLOY_BRANCH', defaultValue: 'main', description: 'Trusted branch this job deploys automatically after a green build.')
        string(name: 'DEPLOY_PROJECT', defaultValue: 'postiliste-ci-deploy', description: 'Docker Compose project name for the demonstration deployment.')
        string(name: 'DEPLOY_PORT', defaultValue: '3001', description: 'Local host port for the demonstration app.')
        string(name: 'DEPLOY_MAIL_PORT', defaultValue: '8026', description: 'Local host port for the demonstration mail viewer.')
    }

    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                script {
                    // Pipeline SCM is configured with the GitHub credential ID in Jenkins.
                    final def revision = checkout scm
                    env.SOURCE_BRANCH = (env.BRANCH_NAME ?: revision.GIT_BRANCH ?: '').replaceFirst('^(origin/|refs/heads/)', '')
                    env.TEST_IMAGE = "postiliste:test-${revision.GIT_COMMIT.take(12)}"
                    env.APP_IMAGE = "postiliste:${revision.GIT_COMMIT.take(12)}"
                    echo "Source branch: ${env.SOURCE_BRANCH}; commit: ${revision.GIT_COMMIT}"
                }
            }
        }

        stage('Build test image') {
            steps {
                sh 'docker build --target test -f docker/webapp/Dockerfile -t "$TEST_IMAGE" .'
            }
        }

        stage('Lint and formatting') {
            steps {
                sh 'docker run --rm "$TEST_IMAGE" npm run lint'
                sh 'docker run --rm "$TEST_IMAGE" npm run format:check'
            }
        }

        stage('Tests with PostgreSQL') {
            steps {
                sh '''
                    set -eu
                    network="$(docker network create "postiliste-ci-$(date +%s)-$$")"
                    database=''

                    cleanup() {
                        if [ -n "$database" ]; then
                            docker rm -fv "$database" >/dev/null 2>&1 || true
                        fi
                        docker network rm "$network" >/dev/null 2>&1 || true
                    }
                    trap cleanup EXIT

                    # Test-only password; database is disposable and has no published port.
                    database="$(docker run -d --network "$network" --network-alias test-db \
                        -e POSTGRES_DB=postiliste_test -e POSTGRES_USER=test \
                        -e POSTGRES_PASSWORD=test-local-only postgres:17-alpine)"
                    attempts=0
                    until docker exec "$database" pg_isready -h 127.0.0.1 -U test -d postiliste_test; do
                        attempts=$((attempts + 1))
                        if [ "$attempts" -ge 45 ]; then
                            docker logs "$database"
                            exit 1
                        fi
                        sleep 2
                    done
                    docker run --rm --network "$network" \
                        -e TEST_DATABASE_URL=postgresql://test:test-local-only@test-db:5432/postiliste_test \
                        "$TEST_IMAGE" npm test
                '''
            }
        }

        stage('Build production image') {
            steps {
                sh 'docker build --target production -f docker/webapp/Dockerfile -t "$APP_IMAGE" .'
            }
        }

        stage('Deploy and verify') {
            when {
                expression {
                    env.SOURCE_BRANCH == params.DEPLOY_BRANCH && !env.CHANGE_ID
                }
            }
            steps {
                withCredentials([
                    string(credentialsId: 'postiliste-postgres-password', variable: 'POSTGRES_PASSWORD'),
                    string(credentialsId: 'postiliste-admin-password', variable: 'ADMIN_PASSWORD'),
                    string(credentialsId: 'postiliste-session-secret', variable: 'SESSION_SECRET')
                ]) {
                    withEnv([
                        "APP_PORT=${params.DEPLOY_PORT}",
                        "SMTP_UI_PORT=${params.DEPLOY_MAIL_PORT}",
                        "COMPOSE_PROJECT_NAME=${params.DEPLOY_PROJECT}"
                    ]) {
                        sh '''
                            set -eu
                            docker compose up -d --no-build --wait --wait-timeout 120
                            docker compose ps
                            docker compose exec -T app node -e "fetch('http://127.0.0.1:3000/health').then(async r => { console.log('GET /health', r.status, await r.text()); if (!r.ok) process.exitCode = 1; }).catch(error => { console.error(error); process.exitCode = 1; })"
                        '''
                    }
                }
            }
        }
    }

    post {
        always {
            sh 'if [ -n "${TEST_IMAGE:-}" ]; then docker image rm "$TEST_IMAGE" >/dev/null 2>&1 || true; fi'
        }
    }
}
