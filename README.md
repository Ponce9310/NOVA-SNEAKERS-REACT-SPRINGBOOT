# 👟 NOVA SNEAKERS
### Sistema de comercio electrónico Full Stack

NOVA SNEAKERS es una aplicación web de comercio electrónico orientada a la venta y administración de zapatillas. El proyecto integra un frontend desarrollado con React, un backend construido con Java y Spring Boot, y una base de datos MySQL.

El sistema permite gestionar usuarios, productos, inventario y pedidos mediante una arquitectura cliente-servidor, incorporando autenticación y control de acceso.

---

## 🚀 Tecnologías utilizadas

### Frontend
- React
- Vite
- JavaScript
- HTML5
- CSS3
- Nginx para despliegue mediante Docker

### Backend
- Java
- Spring Boot
- Maven
- Spring Security
- JWT para autenticación
- BCrypt para codificación de contraseñas
- Swagger / OpenAPI para documentación de API

### Base de datos
- MySQL 8
- Persistencia de información mediante el backend

### Herramientas
- Docker
- Docker Compose
- Git y GitHub
- Postman
- Visual Studio Code
- IntelliJ IDEA

---

## 📂 Estructura del proyecto

```text
NOVA-SNEAKERS/
│
├── INFORME/
│
├── PROYECTO-NOVA SNEACKER-BACKEND/
│   ├── src/
│   ├── pom.xml
│   └── Dockerfile
│
├── PROYECTO-NOVA SNEAKERS-REACT/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── Nova_API.postman_collection.json
├── DOCKER-Y-SWAGGER.md
├── GUIA-PASO-A-PASO.md
├── INFORME-RUBRICA.md
├── INTEGRACION-NOVA-LOCAL.md
├── README-INTEGRACION.txt
└── README.md
```

---

## ✨ Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Control de acceso según roles de usuario.
- Gestión de usuarios.
- Consulta y administración de productos.
- Creación y actualización de productos.
- Administración del stock.
- Gestión de pedidos.
- Actualización del estado de los pedidos.
- Comunicación entre frontend y backend mediante API REST.
- Documentación de endpoints mediante Swagger.
- Pruebas de endpoints mediante Postman.

---

## 🏗️ Arquitectura del sistema

El proyecto utiliza una arquitectura Full Stack dividida en tres componentes principales:

**1. Frontend – React**

Interfaz gráfica donde los usuarios interactúan con el sistema, consultan productos y realizan operaciones disponibles según sus permisos.

**2. Backend – Spring Boot**

Se encarga de procesar las solicitudes del frontend, aplicar las reglas de negocio, validar la autenticación y comunicarse con la base de datos.

**3. Base de datos – MySQL**

Almacena la información correspondiente a usuarios, productos, inventario y pedidos.

Flujo general:

```text
USUARIO
   │
   ▼
FRONTEND REACT
   │
   ▼
API REST
   │
   ▼
BACKEND SPRING BOOT
   │
   ▼
BASE DE DATOS MYSQL
```

---

## 🐳 Ejecución mediante Docker

El proyecto incluye configuración para ejecutar sus componentes mediante Docker Compose.

### Requisitos

- Docker Desktop instalado.
- Docker Compose disponible.
- Git instalado para clonar el repositorio.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Ponce9310/NOVA-SNEAKERS-REACT-SPRINGBOOT.git
```

### 2. Ingresar a la carpeta

```bash
cd NOVA-SNEAKERS-REACT-SPRINGBOOT
```

### 3. Revisar la configuración

Verificar el archivo `docker-compose.yml` y las variables de entorno necesarias antes de iniciar los servicios.

### 4. Construir e iniciar los contenedores

```bash
docker compose up --build
```

### 5. Detener los servicios

```bash
docker compose down
```

**Importante:** Las variables de entorno y credenciales deben configurarse localmente según los archivos de ejemplo y la documentación del proyecto. No se deben publicar contraseñas ni claves privadas.

---

## 📡 API y documentación

El backend proporciona endpoints REST para la comunicación con el frontend.

La documentación de la API se encuentra disponible mediante Swagger / OpenAPI cuando el backend está iniciado y configurado.

La ruta habitual de Swagger UI es:

```text
http://localhost:8080/swagger-ui/index.html
```

La colección de Postman incluida en el repositorio permite importar y ejecutar solicitudes para probar los endpoints de la aplicación.

---

## 🧪 Pruebas

Para realizar pruebas de la API:

1. Iniciar el backend y la base de datos.
2. Abrir Postman.
3. Importar `Nova_API.postman_collection.json`.
4. Configurar las variables necesarias.
5. Ejecutar las solicitudes disponibles.
6. Revisar las respuestas y los códigos de estado HTTP.

---

## 📌 Estado del proyecto

**Proyecto integrado Full Stack.**

El repositorio contiene el frontend React, backend Spring Boot, configuración de base de datos, archivos de integración, documentación y colección de pruebas Postman.

---


Proyecto académico de desarrollo de software.

---

## 📄 Licencia

Proyecto desarrollado con fines académicos y de aprendizaje.
