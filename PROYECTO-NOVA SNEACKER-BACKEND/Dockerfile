# ---------- Etapa 1: compilar el JAR con Maven y JDK 21 ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# Los tests se omiten aquí porque necesitan MySQL encendido (se ejecutan fuera de Docker).
RUN mvn -B -DskipTests package

# ---------- Etapa 2: imagen final liviana, solo con el JRE 21 ----------
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
# La conexión a la base se configura con variables de entorno (DB_URL, DB_USERNAME, DB_PASSWORD...).
ENTRYPOINT ["java", "-jar", "app.jar"]
