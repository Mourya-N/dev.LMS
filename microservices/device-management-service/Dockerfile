FROM eclipse-temurin:17-jre

WORKDIR /app

COPY target/device-management-service-0.0.1-SNAPSHOT.jar app.jar

ENV SPRING_PROFILES_ACTIVE=prod

ENTRYPOINT ["java", "-jar", "app.jar"]
