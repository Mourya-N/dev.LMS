# SkyllX LMS: `coding-labs-service` Microservice Documentation

This document provides a comprehensive overview of the standalone `coding-labs-service` microservice, detailing its architecture, components, features, and implementation phases.

---

## 🏗️ Architecture & Tech Stack

The `coding-labs-service` is a microservice built inside thes LMS ecosystem to manage coding exercises, hands-on lab sessions, online code executions, and student analytics.

- **Language & Framework**: Java 17, Spring Boot 3.2.5
- **Build Tool**: Maven
- **Service Discovery**: Spring Cloud Netflix Eureka Client
- **Authentication**: Stateless JWT Authentication with Spring Security
- **Database & ORM**: MySQL, Spring Data JPA, and Hibernate 6 (MySQL's native `JSON` columns are utilized, not PostgreSQL's `jsonb`)
- **Real-Time Notifications**: Spring WebSockets + STOMP Messaging
- **HTTP/REST Client**: Spring WebFlux WebClient (used for communicating with Judge0)
- **Code Execution**: Integrates with **Judge0 CE API** (Third-party sandbox execution engine)
- **Utilities**: Lombok, MapStruct, Jackson

---

## 🛠️ Features & Component Implementations

### 1. Security & Authentication
- **JWT-Based Stateless Auth**: Incoming HTTP requests are intercepted by `JwtAuthFilter` which extracts and validates the bearer token against the shared JWT secret.
- **Context Propagation**: Decoded JWT claims (user ID, organization ID, name, role) are bound to Spring Security's `SecurityContext` using a custom `UserPrincipal` object.
- **Role-Based Access Control (RBAC)**:
  - Student endpoints (`/api/coding-labs/**`) require `USER`, `ORG_ADMIN`, or `SUPER_ADMIN` roles.
  - Admin endpoints (`/api/admin/coding-labs/**`) are strictly secured to `ORG_ADMIN` or `SUPER_ADMIN` roles.

### 2. Problem Management (Phase 2)
- **Entities**:
  - `Problem` (represents a coding challenge, stores metadata, and includes boilerplates/solutions maps).
  - `TestCase` (stores input and expected output for grading).
  - `ProblemExample` (stores public examples visible to the student).
- **Hibernate 6 JSON Mappings**: Boilerplate and solution key-value maps are annotated with `@JdbcTypeCode(SqlTypes.JSON)` to enable clean JSON serialization/deserialization into MySQL tables.
- **APIs**:
  - Full Admin CRUD APIs to create, read, update, and delete problems, test cases, and examples.
  - Student list retrieval with filters (difficulty, tags).

### 3. Lab Management & Scheduling (Phase 3A)
- **Entities**:
  - `Lab` (defines a lab workspace, batch assignments, and deadlines).
  - `LabProblem` (cross-references problems inside a lab with custom order indexes).
  - `LabEnrollment` (tracks student progress, score, and problems completed inside a lab).
- **APIs**:
  - Admin controls to manage labs, assign/remove problems, and reorder problems within a lab.
  - Student endpoints to retrieve assigned labs and track progress.
- **Automated Scheduler**:
  - `@EnableScheduling` enables a periodic daemon (`LabStatusScheduler`) that updates lab statuses (`UPCOMING`, `ACTIVE`, `ENDED`) dynamically based on system time and deadlines.

### 4. Code Execution & Student History (Phase 3B)
- **Entity**:
  - `Submission` (stores student submission source code, verdict, execution logs, runtime speed, memory limits, and copy-paste flags).
- **Execution Flow**:
  1. Student posts code to `/submissions` endpoint.
  2. The system saves the submission immediately with a `PENDING` verdict and returns an HTTP `202 Accepted` status to the frontend.
  3. The grading pipeline is executed asynchronously (`@Async("submissionExecutor")`) off the main HTTP request thread.
  4. The executor communicates with the **Judge0 API** via WebClient to execute the code against all test cases.
  5. The service aggregates test case verdicts to compute the final score.
  6. Upon completion, the result is saved, progress is written to `LabEnrollment`, and the verdict is pushed in real-time to the student's browser via **WebSocket (STOMP)** at `/topic/submissions/{userId}`.
- **LazyInitialization Fix**: The asynchronous pipeline is refactored to fetch entity records by ID within its own transactional context, preventing `LazyInitializationException` after the HTTP thread has closed.
- **Refactored Student History Endpoints**: The student submission history endpoints are mapped in their logical controllers to maintain clean REST paths:
  - `GET /api/coding-labs/problems/{problemId}/submissions` (located in [ProblemController.java](file:///c:/Users/melvin%20vikas/Desktop/LMS/Microservices/coding-labs-service/src/main/java/com/lms/codinglabs/modules/problem/controller/ProblemController.java))
  - `GET /api/coding-labs/labs/{labId}/submissions` (located in [LabController.java](file:///c:/Users/melvin%20vikas/Desktop/LMS/Microservices/coding-labs-service/src/main/java/com/lms/codinglabs/modules/lab/controller/LabController.java))

### 5. Admin Analytics (Phase 4)
Provides high-performance, read-only aggregated queries targeting the database schemas to feed the admin control panel charts and stat cards:
- **`GET /dashboard`**: Returns a single unified response combining stats, trends, verdicts, pass rates, and table metrics.
- **`GET /stats`**: Feeds the KPI stats cards (e.g. active labs, average pass rate, total submissions).
- **`GET /trends`**: Provides a rolling 30-day chronological count of submissions and successful accepts.
- **`GET /verdicts`**: Returns verdict frequencies (donut chart).
- **`GET /pass-rates`**: Returns horizontal bar chart data comparing problem difficulty metrics.
- **`GET /problems`**: Feeds a sortable database grid monitoring problem success statistics.
- **Database Safety**: Built using read-only JPQL aggregates (`@Transactional(readOnly = true)`) bypassing write states entirely.

### 6. Frontend Improvements
- **Duplicated Submit Button Fix**: Resolved a visual redundancy issue by removing the duplicate `Submit` button from the top navigation header ([Navbar.jsx](file:///c:/Users/melvin%20vikas/Desktop/LMS/LMS-frontend/src/components/student-components/CodingLab/Navbar.jsx)), consolidating student submission controls inside the code editor toolbar ([CodeEditorEnhanced.jsx](file:///c:/Users/melvin%20vikas/Desktop/LMS/LMS-frontend/src/components/student-components/CodingLab/CodeEditorEnhanced.jsx)) to match modern code editor layouts.

---

## 🚀 Deployment & Local Environment Setup

### 📦 Docker Containerization
- The microservice uses a multi-arch containerized build based on the modern, stable JDK base image `eclipse-temurin:17-jdk` for consistency across local/staging setups.
- **Dockerfile**:
  ```dockerfile
  FROM eclipse-temurin:17-jdk
  WORKDIR /app
  COPY target/coding-labs-service-0.0.1-SNAPSHOT.jar app.jar
  EXPOSE 8085
  ENTRYPOINT ["java", "-jar", "app.jar"]
  ```

### ⛵ Kubernetes Integration
- The service is orchestrated in Kubernetes with the manifest [`k8s/coding-labs-service.yml`](file:///c:/Users/melvin%20vikas/Desktop/LMS/Microservices/k8s/coding-labs-service.yml).
- It binds to the shared secrets config maps (`lms-secrets`), registers with Netflix Eureka (`discovery-service`), and connects internally to the `mysql` cluster database service.

### 🌉 Running Locally for Development
1. **Database Tunnel**: Port-forward the Kubernetes cluster database to your local machine:
   ```powershell
   kubectl port-forward svc/mysql 3307:3306
   ```
2. **Auto Database Creation**: The local configuration utilizes `createDatabaseIfNotExist=true` inside the connection string parameters:
   ```yaml
   url: jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:coding_labs_db}?createDatabaseIfNotExist=true
   ```
3. **Execute the Application**:
   ```powershell
   $env:DB_PORT="3307"
   mvn spring-boot:run
   ```
