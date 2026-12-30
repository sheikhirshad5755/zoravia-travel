# Stage 1: Build the Spring Boot executable JAR with Java 21
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

# Copy Gradle wrapper & build files first for better layer caching
COPY gradlew gradlew.bat settings.gradle.kts build.gradle.kts ./
COPY gradle ./gradle
RUN chmod +x gradlew

# Copy application source (secrets are excluded via .dockerignore)
COPY src ./src

# Build JAR (tests are run in CI/locally before deploy)
RUN ./gradlew bootJar -x test --no-daemon

# Stage 2: Minimal Java 21 runtime image
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as non-root user
RUN groupadd --system app && useradd --system --gid app app
COPY --from=build /app/build/libs/*.jar /app/app.jar
RUN chown app:app /app/app.jar
USER app

# Cloud Run injects PORT automatically (default 8080)
ENV PORT=8080
ENV SPRING_PROFILES_ACTIVE=firestore
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT} -XX:MaxRAMPercentage=75.0 -jar /app/app.jar"]
