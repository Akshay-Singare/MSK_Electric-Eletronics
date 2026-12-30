# Stage 1: Build Spring Boot JAR with Maven & Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cache dependencies first for faster rebuilds
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source and build executable JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Lightweight Java 21 JRE Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Install timezone data so billing & reports always run in IST
RUN apk add --no-cache tzdata && \
    addgroup -S appgroup && adduser -S appuser -G appgroup

ENV TZ=Asia/Kolkata \
    JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -Djava.security.egd=file:/dev/./urandom"

COPY --from=build /app/target/*.jar app.jar
RUN chown appuser:appgroup app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
