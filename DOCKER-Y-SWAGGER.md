# Docker y Swagger – Nova Sneakers

## 1. Qué se agregó (y qué NO se tocó)

Tu código funcional **no se modificó**. Solo se agregó lo necesario:

| Archivo | Para qué sirve |
|---|---|
| `docker-compose.yml` (raíz) | Levanta los 3 contenedores con un solo comando |
| `backend/.../Dockerfile` y `.dockerignore` | Imagen del backend (compila el JAR y lo ejecuta) |
| `frontend/.../Dockerfile`, `nginx.conf`, `.dockerignore` | Imagen del frontend (compila React y lo sirve con Nginx) |
| `backend/.../pom.xml` | +1 dependencia: `springdoc-openapi-starter-webmvc-ui 3.0.3` (Swagger) |
| `backend/.../config/OpenApiConfig.java` (nuevo) | Título de la API y botón **Authorize** para el token JWT |
| `backend/.../config/SecurityConfig.java` | +3 líneas: permite abrir la página de Swagger |
| `backend/.../application.properties` | +2 líneas de Swagger (orden alfabético) |
| `backend/.../mvnw` | Estaba vacío (0 bytes); se restauró |

---

## 2. Swagger (probar la API desde el navegador)

Con el backend encendido (desde IntelliJ **o** Docker), abre:

**http://localhost:8080/swagger-ui.html**

### Cómo probar un endpoint protegido (paso a paso)

1. Abre `auth-controller` → `POST /api/auth/login` → **Try it out**.
2. Escribe este cuerpo y presiona **Execute**:
   ```json
   { "correo": "admin@novasneakers.cl", "password": "Admin123" }
   ```
3. En la respuesta, copia el valor de `token` (solo el texto largo, **sin comillas**).
4. Arriba a la derecha presiona el botón verde **Authorize**, pega el token (sin escribir "Bearer"), **Authorize** y **Close**.
5. Listo: ahora todos los endpoints se ejecutan con el rol de esa cuenta.

Para **cambiar de rol**: Authorize → **Logout** → vuelve a hacer login con otra cuenta (`vendedor@novasneakers.cl` / `Vendedor123`, `usuario@novasneakers.cl` / `Usuario123`) y repite el paso 4.

### Pruebas sugeridas

| Con qué rol | Endpoint | Resultado esperado |
|---|---|---|
| Sin token | `GET /api/productos` | 200 (catálogo público) |
| Cliente | `POST /api/pedidos` con el cuerpo de abajo | 201, estado `Pendiente` |
| Cliente | `GET /api/usuarios` | **403** (correcto: no es administrador) |
| Cliente | `PATCH /api/pedidos/{id}/estado` con `{ "estado": "Cancelado" }` | 200 y el stock vuelve |
| Vendedor | `PATCH /api/productos/1/stock` con `{ "stock": 40 }` | 200 |
| Administrador | `GET /api/reportes/ventas-por-vendedor` | 200 |

Cuerpo para `POST /api/pedidos`:
```json
{
  "direccion": "Av. Providencia 1234, Santiago",
  "metodoPago": "Tarjeta (simulado)",
  "items": [ { "codigoProducto": "NS-001", "cantidad": 2 } ]
}
```

Notas:
- Todos los endpoints muestran un candado, incluso los públicos; los públicos funcionan igual.
- Si el login te responde **401** estando en Swagger, tienes guardado un token vencido: **Authorize → Logout** y reintenta.
- La documentación en JSON está en `http://localhost:8080/v3/api-docs`.

---

## 3. Docker

### Cómo decidimos: Docker Desktop + comandos en CMD
Docker Desktop solo es el "motor": **debe estar abierto**, pero **no necesitas usar su interfaz gráfica**. Todo se hace con comandos en CMD, que son más fáciles de repetir y de mostrar al profesor. Usamos `docker compose`, que levanta los tres contenedores juntos (uno por servicio):

| Contenedor | Imagen | Dirección en tu PC |
|---|---|---|
| `nova-db` | `mysql:8.0` | puerto **3307** (el 3306 queda libre para XAMPP) |
| `nova-backend` | construida desde tu backend (Java 21) | http://localhost:8080 |
| `nova-frontend` | construida desde tu React + Nginx | http://localhost:5173 |

### Antes de empezar
1. Abre **Docker Desktop** y espera a que diga *Engine running* (ballena verde).
2. **Cierra** lo que esté usando los puertos 8080 y 5173: el backend corriendo en IntelliJ y `npm run dev` en VS Code. (El MySQL de XAMPP puede seguir encendido.)
3. Necesitas internet la primera vez (descarga imágenes y librerías).

### Levantar todo
Abre CMD en la carpeta `nova_work` (la que contiene `docker-compose.yml`; en el Explorador escribe `cmd` en la barra de direcciones) y ejecuta:

```bat
docker compose up --build
```

La primera vez tarda entre 5 y 10 minutos. Está listo cuando en los mensajes aparece `Started NovaBackendApplication`. Luego abre:

- Tienda: **http://localhost:5173**
- Swagger: **http://localhost:8080/swagger-ui.html**

Si prefieres que quede en segundo plano (CMD libre): `docker compose up -d --build`.

### Comandos útiles

| Comando | Qué hace |
|---|---|
| `docker compose ps` | Muestra los 3 contenedores y su estado |
| `docker compose logs -f backend` | Ve los mensajes del backend en vivo (Ctrl+C para salir) |
| `docker compose stop` | Los apaga sin borrarlos |
| `docker compose down` | Los apaga y elimina (la base de datos se conserva) |
| `docker compose down -v` | Los elimina **y borra la base de datos** (empezar de cero) |
| `docker compose up -d --build backend` | Reconstruye solo el backend después de cambiar código |
| `docker compose up -d --build frontend` | Reconstruye solo el frontend |
| `docker exec -it nova-db mysql -uroot -proot -e "SHOW TABLES;" nova_backend_db` | Muestra las tablas de la base (para enseñarle al profe) |

Los datos de MySQL se guardan en un *volumen* (`nova_db_data`), así que sobreviven aunque apagues los contenedores.

### Opción "contenedor por contenedor" (por si el profe lo pide sin compose)
Es exactamente lo mismo que hace `docker-compose.yml`, paso a paso. Ejecútalo desde `nova_work`, en este orden:

```bat
docker network create nova-net

docker run -d --name nova-db --network nova-net -p 3307:3306 -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=nova_backend_db -v nova_db_data:/var/lib/mysql mysql:8.0 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci

docker build -t nova-backend backend\PROYECTO-NOVA-BACKEND
docker run -d --name nova-backend --network nova-net --restart on-failure -p 8080:8080 -e "DB_URL=jdbc:mysql://nova-db:3306/nova_backend_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Santiago" -e DB_USERNAME=root -e DB_PASSWORD=root nova-backend

docker build -t nova-frontend --build-arg VITE_API_URL=http://localhost:8080/api frontend\NOVA-SNEAKERS-REACT
docker run -d --name nova-frontend -p 5173:80 nova-frontend
```

(Las comillas en `DB_URL` son obligatorias en CMD por los símbolos `&`.) Para apagarlo: `docker rm -f nova-frontend nova-backend nova-db`.

---

## 4. Problemas típicos

| Qué ves | Qué hacer |
|---|---|
| `error during connect` / `docker_engine` / `daemon is not running` | Docker Desktop no está abierto. Ábrelo y espera a *Engine running* |
| `port is already allocated` (8080 o 5173) | Cierra el backend de IntelliJ o `npm run dev` y repite |
| El backend se reinicia unos segundos al inicio | Normal: espera a que MySQL termine de arrancar. Si sigue, `docker compose logs backend` |
| `Could not transfer artifact` / error de descarga | Sin internet, VPN o proxy del colegio |
| La tienda abre pero sin productos | Revisa que el backend esté arriba (`docker compose ps`) y que entres exactamente por `http://localhost:5173` (así lo exige el CORS) |
| Cambié `VITE_API_URL` y no hace efecto | Esa URL se incrusta al compilar: reconstruye con `docker compose up -d --build frontend` |
| Quiero ver datos limpios | `docker compose down -v` y luego `docker compose up --build` |
| `docker compose` no se reconoce | Actualiza Docker Desktop (versiones antiguas usaban `docker-compose` con guion) |

---

## 5. Limpieza recomendada (opcional)

- Borra `backend/PROYECTO-NOVA-BACKEND/[Help`: es un archivo vacío creado por error.
- Borra `frontend/package-lock.json` (87 bytes, sobrante): el correcto es el de `frontend/NOVA-SNEAKERS-REACT/`.
