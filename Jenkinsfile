pipeline {
    agent any

    environment {
        // Configure these to match your environment
        DOCKER_REGISTRY          = 'myregistry.azurecr.io'
        DOCKER_CREDENTIALS_ID    = 'docker-registry-credentials'
        KUBECONFIG_CREDENTIALS_ID = 'kubernetes-kubeconfig'
        K8S_NAMESPACE            = 'default'
        
        // Dynamically get image tag from Git Commit Hash or Jenkins Build ID
        IMAGE_TAG                = "${env.BUILD_NUMBER}-${env.GIT_COMMIT ? env.GIT_COMMIT.substring(0, 7) : 'latest'}"
    }

    options {
        timeout(time: 2, unit: 'HOURS')
        buildDiscarder(logRotator(numToKeepStr: '30'))
        disableConcurrentBuilds()
    }

    stages {
        stage('Determine Changed Services') {
            steps {
                script {
                    echo "Checking for changed services since last commit..."
                    
                    // List of all valid microservices in the workspace
                    def allServices = [
                        'admin-service', 'assignment-service', 'auth-service', 'certificate-service',
                        'coding-labs-service', 'community-service', 'content-sevice', 'course-service',
                        'device-management-service', 'discovery-service', 'enrollment-service', 'exam-service',
                        'forum-service', 'gateway-service', 'interview-service', 'job-service',
                        'notification-service', 'payment-service', 'progress-service', 'reporting-service',
                        'resume-builder-service', 'storage-service', 'user-service'
                    ]
                    
                    def changedServices = []
                    
                    // If forced build or no git commit info, build all services
                    if (env.GIT_PREVIOUS_SUCCESSFUL_COMMIT == null || env.GIT_COMMIT == null) {
                        echo "No previous successful commit found. Building all services."
                        changedServices = allServices
                    } else {
                        // Check git diff between current commit and last successful commit
                        def gitDiff = sh(
                            script: "git diff --name-only ${env.GIT_PREVIOUS_SUCCESSFUL_COMMIT} ${env.GIT_COMMIT}",
                            returnStdout: true
                        ).trim().split('\n')
                        
                        echo "Git Diff Files: ${gitDiff}"
                        
                        // Check which service folders have changes
                        for (service in allServices) {
                            def serviceDir = "microservices/${service}/"
                            for (file in gitDiff) {
                                if (file.startsWith(serviceDir)) {
                                    if (!changedServices.contains(service)) {
                                        changedServices.add(service)
                                    }
                                    break
                                }
                            }
                        }
                    }
                    
                    if (changedServices.isEmpty()) {
                        echo "No microservices changed. Skipping builds."
                    } else {
                        echo "Services to build: ${changedServices}"
                    }
                    
                    // Store the changed services list as a string for subsequent stages
                    env.CHANGED_SERVICES = changedServices.join(',')
                }
            }
        }

        stage('Maven Build & Test') {
            when {
                expression { env.CHANGED_SERVICES != '' }
            }
            steps {
                script {
                    def services = env.CHANGED_SERVICES.split(',')
                    for (service in services) {
                        stage("Build: ${service}") {
                            echo "🔨 Compiling and running tests for ${service}..."
                            dir("microservices/${service}") {
                                sh 'mvn clean package'
                            }
                        }
                    }
                }
            }
        }

        stage('Docker Build & Tag') {
            when {
                expression { env.CHANGED_SERVICES != '' }
            }
            steps {
                script {
                    def services = env.CHANGED_SERVICES.split(',')
                    for (service in services) {
                        stage("Docker: ${service}") {
                            echo "📦 Building Docker image for ${service}..."
                            
                            // Re-map folder content-sevice to artifact content-service if needed
                            def artifactName = service == 'content-sevice' ? 'content-service' : service
                            
                            dir("microservices/${service}") {
                                sh "docker build -t ${DOCKER_REGISTRY}/lms-${artifactName}:${IMAGE_TAG} -t ${DOCKER_REGISTRY}/lms-${artifactName}:latest ."
                            }
                        }
                    }
                }
            }
        }

        stage('Docker Push') {
            when {
                expression { env.CHANGED_SERVICES != '' }
            }
            steps {
                script {
                    def services = env.CHANGED_SERVICES.split(',')
                    withCredentials([usernamePassword(credentialsId: DOCKER_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASSWORD')]) {
                        sh "docker login -u ${DOCKER_USER} -p ${DOCKER_PASSWORD} ${DOCKER_REGISTRY}"
                        
                        for (service in services) {
                            def artifactName = service == 'content-sevice' ? 'content-service' : service
                            echo "🚀 Pushing Docker images for ${service} to registry..."
                            sh "docker push ${DOCKER_REGISTRY}/lms-${artifactName}:${IMAGE_TAG}"
                            sh "docker push ${DOCKER_REGISTRY}/lms-${artifactName}:latest"
                        }
                    }
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                expression { env.CHANGED_SERVICES != '' }
            }
            steps {
                script {
                    def services = env.CHANGED_SERVICES.split(',')
                    configFileProvider([configFile(fileId: KUBECONFIG_CREDENTIALS_ID, variable: 'KUBECONFIG')]) {
                        for (service in services) {
                            stage("Deploy: ${service}") {
                                def artifactName = service == 'content-sevice' ? 'content-service' : service
                                echo "⚓ Deploying ${service} to Kubernetes..."
                                
                                // Replace image tags in deployment yml dynamically and apply it
                                // Or apply the yml and then set the image dynamically
                                sh "kubectl apply -f microservices/k8s/${artifactName}.yml --namespace=${K8S_NAMESPACE}"
                                sh "kubectl set image deployment/${artifactName} ${artifactName}=${DOCKER_REGISTRY}/lms-${artifactName}:${IMAGE_TAG} --namespace=${K8S_NAMESPACE}"
                                
                                // Verify rollout status with 3-minute timeout
                                try {
                                    echo "🔍 Verifying rollout status for ${artifactName}..."
                                    sh "kubectl rollout status deployment/${artifactName} --namespace=${K8S_NAMESPACE} --timeout=180s"
                                } catch (Exception e) {
                                    echo "⚠️ Rollout failed for ${artifactName}! Initiating Rollback..."
                                    sh "kubectl rollout undo deployment/${artifactName} --namespace=${K8S_NAMESPACE}"
                                    error("Deployment of ${artifactName} failed and was rolled back: ${e.getMessage()}")
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline finished."
            cleanWs()
        }
        success {
            echo "CI/CD Pipeline executed successfully! All modified microservices deployed."
        }
        failure {
            echo "CI/CD Pipeline failed. Verify logs for rollback or compile errors."
        }
    }
}
