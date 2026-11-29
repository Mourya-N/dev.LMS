# 🛡️ LMS Ecosystem: Kubernetes Deployment Guide

This guide provides the complete blueprint for building, containerizing, and orchestrating the LMS microservices using Kubernetes.

---

## 🛠️ Step 1: Infrastructure & Storage
Backing services must be healthy before deploying application logic. Execute these from the `microservices` root folder.

### 🍎 Mac / Linux (Bash/Zsh)
```bash
# 1. Deploy Databases, Cache & Messaging
kubectl apply -f k8s/mysql.yml
kubectl apply -f k8s/redis.yml
kubectl apply -f k8s/zookeeper.yml
kubectl apply -f k8s/kafka.yml
kubectl apply -f k8s/judge0.yml

# 2. Create Global Secrets (Literal values, no env files required)
kubectl create secret generic lms-secrets \
  --from-literal=MYSQL_ROOT_PASSWORD="root" \
  --from-literal=JWT_SECRET="myverysecuresecretmyverysecuresecret!!123456" \
  --from-literal=OPENAI_API_KEY="<YOUR_OPENAI_API_KEY>" \
  --from-literal=GEMINI_API_KEY="<YOUR_GEMINI_API_KEY>" \
  --from-literal=VONAGE_API_KEY="<YOUR_VONAGE_API_KEY>" \
  --from-literal=VONAGE_API_SECRET="<YOUR_VONAGE_API_SECRET>" \
  --from-literal=EUREKA_USERNAME="admin" \
  --from-literal=EUREKA_PASSWORD="admin" \
  --from-literal=CLOUDFLARE_ACCOUNT_ID="<YOUR_CLOUDFLARE_ACCOUNT_ID>" \
  --from-literal=CLOUDFLARE_API_TOKEN="<YOUR_CLOUDFLARE_API_TOKEN>" \
  --from-literal=KAFKA_ADVERTISED_LISTENERS="PLAINTEXT://localhost:9092,PLAINTEXT_INTERNAL://kafka:29092" \
  --from-literal=KAFKA_BOOTSTRAP_SERVERS="kafka:9092" \
  --from-literal=SPRING_PROFILES_ACTIVE="prod" \
  --from-literal=JUDGE0_POSTGRES_PASSWORD="judge0" \
  --from-literal=JUDGE0_JWT_SECRET="judge0-secret" \
  --from-literal=JUDGE0_DATABASE_URL="postgresql://judge0:judge0@judge0-postgres:5432/judge0db" \
  --from-literal=CLOUDINARY_CLOUD_NAME="<YOUR_CLOUDINARY_CLOUD_NAME>" \
  --from-literal=CLOUDINARY_API_KEY="<YOUR_CLOUDINARY_API_KEY>" \
  --from-literal=CLOUDINARY_API_SECRET="<YOUR_CLOUDINARY_API_SECRET>" \
  --from-literal=CLOUDINARY_UPLOAD_FOLDER="lms" \
  --from-literal=CLOUDINARY_LIVE_STREAM_ID="<YOUR_CLOUDINARY_LIVE_STREAM_ID>" \
  --from-literal=CLOUDINARY_LIVE_STATUS="IDLE" \
  --from-literal=CLOUDINARY_LIVE_RTMP_URL="rtmp://live.cloudinary.com/streams" \
  --from-literal=CLOUDINARY_LIVE_STREAM_KEY="<YOUR_CLOUDINARY_LIVE_STREAM_KEY>" \
  --from-literal=CLOUDINARY_LIVE_HLS_URL="<YOUR_CLOUDINARY_LIVE_HLS_URL>" \
  --from-literal=CLOUDINARY_LIVE_PLAYER_LINK="<YOUR_CLOUDINARY_LIVE_PLAYER_LINK>" \
  --from-literal=STREAMING_PROVIDER="youtube" \
  --from-literal=YOUTUBE_CLIENT_ID="<YOUR_YOUTUBE_CLIENT_ID>" \
  --from-literal=YOUTUBE_CLIENT_SECRET="<YOUR_YOUTUBE_CLIENT_SECRET>" \
  --from-literal=YOUTUBE_REFRESH_TOKEN="<YOUR_YOUTUBE_REFRESH_TOKEN>" \
  --from-literal=YOUTUBE_DEFAULT_PRIVACY_STATUS="unlisted" \
  --from-literal=SPRING_MAIL_USERNAME="<YOUR_SMTP_EMAIL>" \
  --from-literal=SPRING_MAIL_PASSWORD="<YOUR_SMTP_APP_PASSWORD>" \
  --from-literal=EMAIL_PROVIDER="SMTP" \
  --from-literal=GOOGLE_CLIENT_ID="<YOUR_GOOGLE_CLIENT_ID>" \
  --from-literal=GOOGLE_CLIENT_SECRET="<YOUR_GOOGLE_CLIENT_SECRET>" \
  --from-literal=MICROSOFT_CLIENT_ID="<YOUR_MICROSOFT_CLIENT_ID>" \
  --from-literal=MICROSOFT_TENANT_ID="<YOUR_MICROSOFT_TENANT_ID>" \
  --from-literal=RAZORPAY_KEY="rzp_test_dummykey123" \
  --from-literal=RAZORPAY_SECRET="dummysecret456" \
  --dry-run=client -o yaml | kubectl apply -f -


# 3. create databases for services
kubectl exec mysql-<your mysql pod ID> -- mysql -u root -proot -e "
CREATE DATABASE IF NOT EXISTS admin_service;
CREATE DATABASE IF NOT EXISTS user_service;
CREATE DATABASE IF NOT EXISTS auth_service;
CREATE DATABASE IF NOT EXISTS content_service;
CREATE DATABASE IF NOT EXISTS course_service;
CREATE DATABASE IF NOT EXISTS notification_service;
CREATE DATABASE IF NOT EXISTS exam_service;
CREATE DATABASE IF NOT EXISTS enrollment_service;
CREATE DATABASE IF NOT EXISTS payment_service;
CREATE DATABASE IF NOT EXISTS progress_service;
CREATE DATABASE IF NOT EXISTS certificate_service;
CREATE DATABASE IF NOT EXISTS storage_service;
CREATE DATABASE IF NOT EXISTS suggestion_service;
CREATE DATABASE IF NOT EXISTS assignment_service;
CREATE DATABASE IF NOT EXISTS device_management_service;
CREATE DATABASE IF NOT EXISTS forum_service;
CREATE DATABASE IF NOT EXISTS hr_service;
CREATE DATABASE IF NOT EXISTS interview_service;
CREATE DATABASE IF NOT EXISTS reporting_service;
CREATE DATABASE IF NOT EXISTS resume_builder_service;
CREATE DATABASE IF NOT EXISTS scheduler_service;
CREATE DATABASE IF NOT EXISTS coding_labs_db;"
```

### 🪟 Windows (PowerShell)
```powershell
# 1. Deploy Databases, Cache & Messaging
kubectl apply -f k8s/mysql.yml
kubectl apply -f k8s/redis.yml
kubectl apply -f k8s/zookeeper.yml
kubectl apply -f k8s/kafka.yml
kubectl apply -f k8s/judge0.yml

# 2. Create Global Secrets (Literal values, no env files required)
kubectl create secret generic lms-secrets `
  --from-literal=MYSQL_ROOT_PASSWORD="root" `
  --from-literal=JWT_SECRET="myverysecuresecretmyverysecuresecret!!123456" `
  --from-literal=OPENAI_API_KEY="<YOUR_OPENAI_API_KEY>" `
  --from-literal=GEMINI_API_KEY="<YOUR_GEMINI_API_KEY>" `
  --from-literal=VONAGE_API_KEY="<YOUR_VONAGE_API_KEY>" `
  --from-literal=VONAGE_API_SECRET="<YOUR_VONAGE_API_SECRET>" `
  --from-literal=EUREKA_USERNAME="admin" `
  --from-literal=EUREKA_PASSWORD="admin" `
  --from-literal=CLOUDFLARE_ACCOUNT_ID="<YOUR_CLOUDFLARE_ACCOUNT_ID>" `
  --from-literal=CLOUDFLARE_API_TOKEN="<YOUR_CLOUDFLARE_API_TOKEN>" `
  --from-literal=KAFKA_ADVERTISED_LISTENERS="PLAINTEXT://localhost:9092,PLAINTEXT_INTERNAL://kafka:29092" `
  --from-literal=KAFKA_BOOTSTRAP_SERVERS="kafka:9092" `
  --from-literal=SPRING_PROFILES_ACTIVE="prod" `
  --from-literal=JUDGE0_POSTGRES_PASSWORD="judge0" `
  --from-literal=JUDGE0_JWT_SECRET="judge0-secret" `
  --from-literal=JUDGE0_DATABASE_URL="postgresql://judge0:judge0@judge0-postgres:5432/judge0db" `
  --from-literal=CLOUDINARY_CLOUD_NAME="<YOUR_CLOUDINARY_CLOUD_NAME>" `
  --from-literal=CLOUDINARY_API_KEY="<YOUR_CLOUDINARY_API_KEY>" `
  --from-literal=CLOUDINARY_API_SECRET="<YOUR_CLOUDINARY_API_SECRET>" `
  --from-literal=CLOUDINARY_UPLOAD_FOLDER="lms" `
  --from-literal=CLOUDINARY_LIVE_STREAM_ID="<YOUR_CLOUDINARY_LIVE_STREAM_ID>" `
  --from-literal=CLOUDINARY_LIVE_STATUS="IDLE" `
  --from-literal=CLOUDINARY_LIVE_RTMP_URL="rtmp://live.cloudinary.com/streams" `
  --from-literal=CLOUDINARY_LIVE_STREAM_KEY="<YOUR_CLOUDINARY_LIVE_STREAM_KEY>" `
  --from-literal=CLOUDINARY_LIVE_HLS_URL="<YOUR_CLOUDINARY_LIVE_HLS_URL>" `
  --from-literal=CLOUDINARY_LIVE_PLAYER_LINK="<YOUR_CLOUDINARY_LIVE_PLAYER_LINK>" `
  --from-literal=STREAMING_PROVIDER="youtube" `
  --from-literal=YOUTUBE_CLIENT_ID="<YOUR_YOUTUBE_CLIENT_ID>" `
  --from-literal=YOUTUBE_CLIENT_SECRET="<YOUR_YOUTUBE_CLIENT_SECRET>" `
  --from-literal=YOUTUBE_REFRESH_TOKEN="<YOUR_YOUTUBE_REFRESH_TOKEN>" `
  --from-literal=YOUTUBE_DEFAULT_PRIVACY_STATUS="unlisted" `
  --from-literal=SPRING_MAIL_USERNAME="<YOUR_SMTP_EMAIL>" `
  --from-literal=SPRING_MAIL_PASSWORD="<YOUR_SMTP_APP_PASSWORD>" `
  --from-literal=EMAIL_PROVIDER="SMTP" `
  --from-literal=GOOGLE_CLIENT_ID="<YOUR_GOOGLE_CLIENT_ID>" `
  --from-literal=GOOGLE_CLIENT_SECRET="<YOUR_GOOGLE_CLIENT_SECRET>" `
  --from-literal=MICROSOFT_CLIENT_ID="<YOUR_MICROSOFT_CLIENT_ID>" `
  --from-literal=MICROSOFT_TENANT_ID="<YOUR_MICROSOFT_TENANT_ID>" `
  --from-literal=RAZORPAY_KEY="rzp_test_dummykey123" `
  --from-literal=RAZORPAY_SECRET="dummysecret456" `
  --dry-run=client -o yaml | kubectl apply -f -


# 3. create databases for services
kubectl exec mysql-<your mysql pod ID> -- mysql -u root -proot -e "
CREATE DATABASE IF NOT EXISTS admin_service;
CREATE DATABASE IF NOT EXISTS user_service;
CREATE DATABASE IF NOT EXISTS auth_service;
CREATE DATABASE IF NOT EXISTS content_service;
CREATE DATABASE IF NOT EXISTS course_service;
CREATE DATABASE IF NOT EXISTS notification_service;
CREATE DATABASE IF NOT EXISTS exam_service;
CREATE DATABASE IF NOT EXISTS enrollment_service;
CREATE DATABASE IF NOT EXISTS payment_service;
CREATE DATABASE IF NOT EXISTS progress_service;
CREATE DATABASE IF NOT EXISTS certificate_service;
CREATE DATABASE IF NOT EXISTS storage_service;
CREATE DATABASE IF NOT EXISTS suggestion_service;
CREATE DATABASE IF NOT EXISTS assignment_service;
CREATE DATABASE IF NOT EXISTS device_management_service;
CREATE DATABASE IF NOT EXISTS forum_service;
CREATE DATABASE IF NOT EXISTS hr_service;
CREATE DATABASE IF NOT EXISTS interview_service;
CREATE DATABASE IF NOT EXISTS reporting_service;
CREATE DATABASE IF NOT EXISTS resume_builder_service;
CREATE DATABASE IF NOT EXISTS scheduler_service;
CREATE DATABASE IF NOT EXISTS coding_labs_db;"
```

---

## 🏗️ Step 2: Service Registry Matrix
| Service | Folder | Docker Image | Internal Port |
| :--- | :--- | :--- | :--- |
| **Discovery** | `discovery-service` | `lms-discovery-service:latest` | 8761 |
| **Gateway** | `gateway-service` | `lms-gateway-service:latest` | 8080 |
| **Admin** | `admin-service` | `lms-admin-service:latest` | 8080 |
| **Auth** | `auth-service` | `lms-auth-service:latest` | 8081 |
| **Content** | `content-service` | `lms-content-service:latest` | 8084 |
| **Course** | `course-service` | `lms-course-service:latest` | 8085 |
| **User** | `user-service` | `lms-user-service:latest` | 8086 |
| **Notification** | `notification-service` | `lms-notification-service:latest` | 8087 |
| **Exam** | `exam-service` | `lms-exam-service:latest` | 8088 |
| **Enrollment** | `enrollment-service` | `lms-enrollment-service:latest` | 8089 |
| **Payment** | `payment-service` | `lms-payment-service:latest` | 8090 |
| **Progress** | `progress-service` | `lms-progress-service:latest` | 8091 |
| **Certificate** | `certificate-service` | `lms-certificate-service:latest` | 8092 |
| **Storage** | `storage-service` | `lms-storage-service:latest` | 8093 |
| **Suggestion** | `suggestion-service` | `lms-suggestion-service:latest` | 8094 |
| **Assignment** | `assignment-service` | `lms-assignment-service:latest` | 8080 |
| **Device Mgmt** | `device-management-service` | `lms-device-management-service:latest` | 8080 |
| **Forum** | `forum-service` | `lms-forum-service:latest` | 8080 |
| **HR** | `hr-service` | `lms-hr-service:latest` | 8080 |
| **Interview** | `interview-service` | `lms-interview-service:latest` | 8080 |
| **Reporting** | `reporting-service` | `lms-reporting-service:latest` | 8080 |
| **Resume Builder** | `resume-builder-service` | `lms-resume-builder-service:latest` | 8080 |
| **Scheduler** | `scheduler-service` | `lms-scheduler-service:latest` | 8080 |
| **Coding Labs** | `coding-labs-service` | `lms-coding-labs-service:latest` | 8085 |

---

## 🚀 Step 3: Deploy & Verify

### 📦 A. Individual Service Deployment
To build and deploy a single service, run the following from the `microservices` root:

#### 🍎 Mac / Linux
```bash
# Example for admin-service
cd admin-service && mvn clean package -DskipTests && docker build -t lms-admin-service:latest . && cd .. && kubectl apply -f k8s/admin-service.yml
```
use this above command for all other services by changing **admin-service** with that particular **service name**

#### 🪟 Windows (PowerShell)
```powershell
# Example for admin-service
Set-Location admin-service; mvn clean package -DskipTests; docker build -t lms-admin-service:latest .; Set-Location ..; kubectl apply -f k8s/admin-service.yml
```
use this above command for all other services by changing **admin-service** with that particular **service name**


---

### 🚀 B. Bulk Build & Deploy (Run All)
From the `microservices` root folder:

#### 🍎 Mac / Linux (Bash/Zsh)
```bash
SERVICES=(
  "discovery-service" "gateway-service" "admin-service" "auth-service" 
  "content-service" "course-service" "user-service" "notification-service" 
  "exam-service" "enrollment-service" "payment-service" "progress-service" 
  "certificate-service" "storage-service" "suggestion-service" "assignment-service" 
  "device-management-service" "forum-service" "hr-service" "interview-service" 
  "reporting-service" "resume-builder-service" "scheduler-service"
)

for svc in "${SERVICES[@]}"; do
  echo "🔨 Building $svc..."
  cd $svc && mvn clean package -DskipTests && docker build -t lms-$svc:latest . && cd ..
  echo "🚀 Deploying $svc..."
  kubectl apply -f k8s/$svc.yml
done
```

#### 🪟 Windows (PowerShell)
```powershell
$services = @(
  "discovery-service", "gateway-service", "admin-service", "auth-service",
  "content-service", "course-service", "user-service", "notification-service",
  "exam-service", "enrollment-service", "payment-service", "progress-service",
  "certificate-service", "storage-service", "suggestion-service", "assignment-service",
  "device-management-service", "forum-service", "hr-service", "interview-service",
  "reporting-service", "resume-builder-service", "scheduler-service"
)

foreach ($svc in $services) {
    Write-Host "🔨 Building $svc..." -ForegroundColor Cyan
    Set-Location $svc
    mvn clean package -DskipTests
    docker build -t "lms-$svc:latest" .
    Set-Location ..
    Write-Host "🚀 Deploying $svc..." -ForegroundColor Green
    kubectl apply -f "k8s/$svc.yml"
}
```

---

## 🔍 Step 4: Maintenance & Debugging

### 1. Monitoring & Logs
*   **List all pods**: `kubectl get pods`
*   **Real-time Logs**: `kubectl logs -f <pod-name>`
*   **Deep Diagnostics**: `kubectl describe pod <pod-name>`

### 2. Applying New Image Changes (Hot Restart)
```bash
kubectl rollout restart deployment <service-name>
```

### 🌉 Connectivity Tunneling
```bash
kubectl port-forward service/gateway-service 8080:8080
```


### 🌉 Mysql
```bash
kubectl port-forward svc/mysql 3307:3306
```

