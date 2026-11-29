# To Run Locally

# | Requirement                    | Status Check                               |
# | ------------------------------ | ------------------------------------------ |
# | `Docker` installed             | `docker -v`                                |
# | `MySQL` running                | via Docker or local                        |
# | `Eureka` running               | `http://localhost:8761` should open        |
# | `admin-service` code           | Main class: `AdminServiceApplication.java` |
# | `application-local.yml`        | Configured for local profile               |
# | `Flyway` included in `pom.xml` | Yes                                        |
# / --------------------------------------------------------------------------- /

# Run the Application
1. Go to service directory and build the service - ./mvnw clean install
2. After in the same line Run Docker             - docker-compose down -v
                                                   docker volume prune -f
                                                   docker-compose up --build

3. To check the database [go to command prompt]  - docker exec -it lms-mysql mysql -uroot -proot
4. Use sql queries 