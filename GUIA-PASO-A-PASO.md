# Guía paso a paso: cómo hacer correr Nova Sneakers

Esta guía va **de a una parte por vez**, para que entiendas qué hace cada pieza. Al final de cada paso hay un **✅ Debes ver…**: si lo ves, vas bien; si no, salta a la sección *Problemas comunes* (parte 10).

## Parte 0 · Qué piezas tiene el proyecto

```
 Navegador ──▶ FRONTEND (React)  ──▶  BACKEND (Spring Boot)  ──▶  BASE DE DATOS (MySQL)
               http://localhost:5173    http://localhost:8080        puerto 3306 (XAMPP)
                                        └─ Swagger: /swagger-ui.html
```

- La **base de datos** guarda usuarios, productos y pedidos.
- El **backend** es la lógica y la API. Habla con la base de datos.
- El **frontend** es la tienda que ves en el navegador. Habla con el backend.
- **Swagger** y **Postman** sirven para probar el backend sin usar el frontend.

Se encienden **en este orden: base de datos → backend → frontend**. Si algo falla, casi siempre es porque la pieza anterior no estaba encendida.

Hay dos formas de correrlo, y aquí las verás en orden:
- **Partes 1 a 8: manual**, cada pieza por separado (así entiendes cómo funciona).
- **Parte 9: con Docker**, las tres piezas con un solo comando.

---

## Parte 1 · Instalar lo necesario (una sola vez)

| Programa | Para qué | Cómo comprobarlo (en CMD) |
|---|---|---|
| **Java 21** (JDK, Temurin) | Ejecutar el backend | `java -version` → debe decir `21` |
| **Node.js 20 o más** | Ejecutar el frontend | `node -v` y `npm -v` |
| **XAMPP** | Base de datos MySQL | Se abre su panel de control |
| **IntelliJ IDEA** o solo CMD | Ejecutar el backend | — |
| **VS Code** (opcional) | Ver el frontend | — |
| **Postman** | Probar la API | — |
| **Docker Desktop** | Solo para la parte 9 | `docker --version` |

> Abre CMD así: en el Explorador de archivos, entra a una carpeta, haz clic en la **barra de direcciones**, escribe `cmd` y presiona Enter. El CMD queda abierto en esa carpeta.

---

## Parte 2 · Encender la base de datos

1. Abre el **Panel de control de XAMPP**.
2. En la fila **MySQL**, presiona **Start**. (Apache no hace falta.)

✅ **Debes ver:** MySQL con fondo verde y un número de puerto (3306).

**No tienes que crear nada a mano.** El backend crea la base `nova_backend_db` y sus tablas solo la primera vez que arranca.

---

## Parte 3 · Encender el backend

Elige **una** de las dos formas.

### Opción A: con CMD
1. Abre CMD **dentro de** `nova_work\backend\PROYECTO-NOVA-BACKEND` (la carpeta donde está `pom.xml`).
2. Ejecuta:
   ```bat
   mvnw.cmd spring-boot:run
   ```
   La primera vez descarga librerías (necesita internet) y puede tardar varios minutos.

### Opción B: con IntelliJ
1. **File → Open** y elige la carpeta `PROYECTO-NOVA-BACKEND`. Espera a que termine de cargar.
2. Abre `NovaBackendApplication.java` y presiona el triángulo verde **Run**.

✅ **Debes ver**, al final de los mensajes: `Tomcat started on port 8080` y `Started NovaBackendApplication`.

**Deja esa ventana abierta**: si la cierras, el backend se apaga. (Para apagarlo a propósito: `Ctrl + C`.)

### Comprueba que respondió
1. Abre en el navegador: **http://localhost:8080/api/productos**
2. ✅ **Debes ver** una lista larga de zapatillas en formato JSON (44 productos).
3. En phpMyAdmin (botón **Admin** de MySQL en XAMPP) refresca: ✅ debe existir la base `nova_backend_db` con tablas como `usuarios`, `productos` y `pedidos`.

> **Qué pasó por dentro:** al iniciar, el backend creó las tablas y cargó las 3 cuentas demo y el catálogo de ejemplo (esto lo hace `DatosDemo`; no se duplica si reinicias).

---

## Parte 4 · Probar el backend con Swagger

Swagger es una página que **se genera sola desde tu código** y te deja probar cada endpoint con botones.

Abre: **http://localhost:8080/swagger-ui.html**

**Probar un endpoint protegido (paso a paso):**
1. Abre `auth-controller` → `POST /api/auth/login` → **Try it out**.
2. Pega este cuerpo y presiona **Execute**:
   ```json
   { "correo": "admin@novasneakers.cl", "password": "Admin123" }
   ```
3. En la respuesta copia el valor de `token` (solo el texto largo, sin comillas).
4. Arriba a la derecha presiona **Authorize**, pega el token (sin escribir "Bearer") y confirma.
5. Ahora prueba `GET /api/usuarios` → ✅ debe responder **200** con la lista de usuarios.
6. Haz **Authorize → Logout**, entra como cliente (`usuario@novasneakers.cl` / `Usuario123`), autoriza de nuevo y repite `GET /api/usuarios` → ✅ ahora debe responder **403**. Ese es el sistema de roles funcionando.

### ¿Se puede importar una colección en Swagger, como en Postman?
**No**, y no hace falta. Swagger UI no importa colecciones: construye su documentación leyendo tu código (los controllers), así que **siempre está actualizado y no hay nada que importar**.

Lo que sí funciona es **al revés**: Postman puede importar la documentación de Swagger. En Postman: **Import → Link** y pega `http://localhost:8080/v3/api-docs` (con el backend encendido). Postman crea una colección con todos los endpoints. Esa es una colección básica, sin lógica.

| | Swagger | Postman (la colección incluida) |
|---|---|---|
| Para qué | Explorar y probar a mano rápido | Pruebas repetibles con flujo y comprobaciones |
| Se mantiene solo | Sí (se genera del código) | No, es un archivo aparte |
| Comprueba resultados solo | No | Sí (cada petición tiene tests) |
| Sirve para mostrar al profe | La documentación | Que el sistema funciona de punta a punta |

---

## Parte 5 · Encender el frontend

1. Abre **otro** CMD (no cierres el del backend) dentro de `nova_work\frontend\NOVA-SNEAKERS-REACT`.
2. La **primera vez**, instala las dependencias:
   ```bat
   npm install
   ```
3. Arranca la tienda:
   ```bat
   npm run dev
   ```

✅ **Debes ver:** un mensaje con `Local: http://localhost:5173/`. Abre esa dirección: se ve la tienda con los productos.

> **No necesitas crear un `.env`.** El frontend ya apunta por defecto al backend en `http://localhost:8080/api`. (El archivo `.env.example` solo muestra cómo cambiarlo.)
>
> **Importante:** debe abrirse en el puerto **5173**. El backend solo acepta peticiones desde esa dirección (CORS). Si Vite avisa que usó otro puerto (5174…) es porque 5173 estaba ocupado: ciérralo y vuelve a arrancar.

---

## Parte 6 · Probar todo junto, en la tienda

Con los tres encendidos, recorre esto en **http://localhost:5173**:

1. **Sin iniciar sesión**, intenta agregar un producto al carrito → ✅ te lleva a iniciar sesión.
2. **Regístrate** con un correo nuevo e inicia sesión → ✅ entras como **cliente**.
3. Agrega un producto, finaliza la compra simulada → ✅ aparece en tus pedidos, y el stock del producto baja.
4. Cierra sesión y entra como **vendedor** (`vendedor@novasneakers.cl` / `Vendedor123`) → ✅ ves sus ventas y puedes ajustar stock.
5. Entra como **administrador** (`admin@novasneakers.cl` / `Admin123`) → ✅ ves el panel de administración con todo.
6. Vuelve a Swagger (`GET /api/pedidos` con el token de administrador) → ✅ aparece el pedido que acabas de crear en la tienda. Así compruebas que el frontend y el backend hablan de verdad.

---

## Parte 7 · Probar con Postman (la colección completa)

La colección está en `backend\PROYECTO-NOVA-BACKEND\postman\Nova_API.postman_collection.json`.

1. Abre Postman → **Import** → arrastra ese archivo.
2. ✅ Aparece **Nova Sneakers API** con 7 carpetas. No hay que configurar nada: la variable `baseUrl` ya apunta a `http://localhost:8080`.
3. **Ejecución automática (recomendada):** clic derecho sobre la colección → **Run collection** → **Run**.
   ✅ Verás recorrerse las ~101 peticiones y, en verde, cada comprobación. Al final no debe haber ninguna roja.
4. **Ejecución manual:** abre una petición y presiona **Send**. Empieza **siempre por la carpeta `01 Autenticación`**: sus Login guardan los tokens.

**Cómo está pensada:**

| Carpeta | Qué demuestra |
|---|---|
| 01 Autenticación | Login de los 3 roles, registro público (siempre crea cliente), renovación de token, cambio de nombre y de contraseña propios, errores de login |
| 02 Productos | Catálogo público; solo el administrador crea/edita/borra; el vendedor solo ajusta stock |
| 03 Flujo de compras y ventas | Una compra real: el precio lo calcula el servidor, el stock baja, cancelar lo devuelve, el estado solo avanza |
| 04 Usuarios y perfiles | Crear cuentas con rol, cambiar de rol (el perfil se reemplaza), borrar |
| 05 Reportes | Resumen, ventas por vendedor, stock bajo |
| 06 Seguridad | Todo lo que debe ser **rechazado** (401 sin sesión, 403 sin permiso) |
| 99 Limpieza | Borra lo que se creó y devuelve el stock: puedes ejecutar la colección todas las veces que quieras |

**Para entenderla:** abre una petición y mira dos pestañas: **Scripts** (qué guarda y qué comprueba) y **Docs** (qué explica). Si cortas la ejecución a la mitad, ejecuta la carpeta **99** para dejar todo como estaba.

> **Cómo leer un fallo:** en *Test Results*, una comprobación roja indica qué esperaba y qué recibió (por ejemplo, "esperaba estado 201 y fue 401"). Un 401 casi siempre significa que no ejecutaste primero la carpeta 01.

---

## Parte 8 · Apagar la ejecución manual

Antes de pasar a Docker, **apaga lo manual**, porque Docker usa los mismos puertos:

- En el CMD del frontend: `Ctrl + C`.
- En el CMD (o IntelliJ) del backend: `Ctrl + C` / botón **Stop**.
- El MySQL de XAMPP **puede quedar encendido**: Docker usa su propia base de datos.

---

## Parte 9 · Todo con Docker (un solo comando)

**Idea:** hace lo mismo que las partes 2, 3 y 5, pero cada pieza dentro de su propio contenedor (3 contenedores), sin instalar Java ni MySQL en tu PC.

| Contenedor | Reemplaza a | Dirección |
|---|---|---|
| `nova-db` (MySQL 8) | El MySQL de XAMPP | puerto **3307** |
| `nova-backend` (Java 21) | `mvnw spring-boot:run` | http://localhost:8080 |
| `nova-frontend` (Nginx) | `npm run dev` | http://localhost:5173 |

**Pasos:**
1. Abre **Docker Desktop** y espera a que diga *Engine running*.
2. Comprueba que la parte 8 está hecha (nada usando los puertos 8080 y 5173).
3. Abre CMD en la carpeta `nova_work` (la que tiene `docker-compose.yml`) y ejecuta:
   ```bat
   docker compose up --build
   ```
   La primera vez tarda entre 5 y 10 minutos.
4. ✅ **Debes ver** `Started NovaBackendApplication` en los mensajes. Abre:
   - Tienda: http://localhost:5173
   - Swagger: http://localhost:8080/swagger-ui.html

**Todo lo anterior funciona igual:** Swagger y la colección de Postman usan las mismas direcciones, así que puedes volver a ejecutar la parte 7 contra Docker sin cambiar nada.

**Dos cosas que conviene entender:**
- La base de datos de Docker es **otra** distinta a la de XAMPP. Los usuarios y pedidos que creaste en la parte manual **no aparecen** en Docker (y al revés).
- Los datos de Docker se conservan aunque apagues los contenedores.

**Comandos útiles (en CMD, dentro de `nova_work`):**

| Comando | Qué hace |
|---|---|
| `docker compose ps` | Muestra los 3 contenedores y su estado |
| `docker compose logs -f backend` | Mensajes del backend en vivo (`Ctrl + C` para salir) |
| `docker compose stop` | Los apaga |
| `docker compose down` | Los apaga y elimina (la base de datos se conserva) |
| `docker compose down -v` | Además **borra la base de datos** (empezar de cero) |
| `docker compose up -d --build backend` | Reconstruye solo el backend tras cambiar código |

Más detalle (incluido cómo levantarlos uno por uno con `docker run`): `DOCKER-Y-SWAGGER.md`.

---

## Parte 10 · Problemas comunes

| Qué ves | Causa probable | Solución |
|---|---|---|
| `Communications link failure` al arrancar el backend | MySQL apagado | Parte 2: Start en XAMPP |
| `Port 8080 was already in use` | Otro programa (u otra copia del backend) usa el 8080 | Ciérralo, o apaga lo manual si vas a usar Docker |
| `Unknown system variable 'transaction_isolation'` | XAMPP con MariaDB antiguo | En `application.properties`, usa la URL `jdbc:mariadb://...` que está comentada |
| `release version 21 not supported` | Tu Java no es el 21 | Instala JDK 21 y abre un CMD nuevo |
| La tienda carga pero **sin productos** o con errores en la consola (F12, CORS) | Backend apagado, o la tienda no está en el puerto 5173 | Revisa `http://localhost:8080/api/productos`; abre la tienda exactamente en `http://localhost:5173` |
| Postman: `Could not send request` | Backend apagado | Enciéndelo y comprueba `http://localhost:8080/api/productos` |
| Postman: muchas respuestas **401** | No ejecutaste el Login | Ejecuta primero la carpeta **01 Autenticación** |
| Swagger: **401** al hacer login | Tienes un token vencido guardado | **Authorize → Logout** y reintenta |
| `docker compose` no se reconoce / `docker_engine` | Docker Desktop cerrado o antiguo | Ábrelo y espera a *Engine running* |
| `port is already allocated` (Docker) | Lo manual sigue encendido | Parte 8 |
| Quiero empezar de cero (manual) | — | Detén el backend y borra la base `nova_backend_db` en phpMyAdmin; al arrancar se recrea todo |
| Quiero empezar de cero (Docker) | — | `docker compose down -v` y luego `docker compose up --build` |

---

## Resumen para tener a mano

| Qué | Dirección |
|---|---|
| Tienda (frontend) | http://localhost:5173 |
| API (backend) | http://localhost:8080/api/... |
| Swagger | http://localhost:8080/swagger-ui.html |
| Documentación JSON (para importar en Postman) | http://localhost:8080/v3/api-docs |
| phpMyAdmin (XAMPP) | http://localhost/phpmyadmin |
| Base en Docker | `127.0.0.1:3307`, usuario `root`, contraseña `root` |

| Cuenta | Correo | Contraseña |
|---|---|---|
| Administrador | admin@novasneakers.cl | Admin123 |
| Vendedor | vendedor@novasneakers.cl | Vendedor123 |
| Cliente | usuario@novasneakers.cl | Usuario123 |

**Orden de encendido (manual):** MySQL → backend → frontend.
**Orden de apagado:** frontend → backend → (MySQL, opcional).
