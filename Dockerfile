# Fase 1: compilar la aplicación con Maven
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Primero solo el pom.xml para descargar las dependencias (se reutilizan si el pom no cambia)
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Después el código fuente y se genera el .jar
COPY src ./src
RUN mvn -B package -DskipTests

# Fase 2: imagen ligera solo con Java para ejecutar el .jar
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Limita la memoria de Java al 75% de la disponible (Render gratis tiene 512 MB)
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
