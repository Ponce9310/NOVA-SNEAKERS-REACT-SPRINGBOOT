# Nova Sneakers: informe de cumplimiento de la rúbrica

Proyecto: tienda de zapatillas con backend Spring Boot, frontend React, autenticación JWT con roles, Swagger y Docker.
Este documento (1) resume el cumplimiento de cada punto, (2) indica **cómo demostrarlo** y (3) trae la **explicación redactada** que pide cada criterio, lista para adaptar a tu informe. Reemplaza las frases entre corchetes por los requerimientos exactos de tu cliente.

## Resumen

| # | Criterio | Estado | Cómo demostrarlo |
|---|---|---|---|
| 1 | Backend con BD, modelos y lógica de negocio | Cumple | phpMyAdmin / `docker exec` mostrando las 7 tablas; carpeta 03 de Postman |
| 2 | API REST con CRUD y Swagger | Cumple | `http://localhost:8080/swagger-ui.html` con 41 endpoints documentados |
| 3 | Integración frontend–backend | Cumple | Comprar en la tienda y ver el pedido en Swagger/phpMyAdmin |
| 4 | Autenticación con roles y JWT (incluye renovación) | Cumple | Carpetas 01 y 06 de Postman; `POST /api/auth/refresh` en Swagger |
| 5 | Sesión persistente y segura en el frontend | Cumple | Iniciar sesión, recargar con F5, esperar/forzar vencimiento |
| 6 | Restricciones de acceso por rol en el frontend | Cumple | Entrar a `/admin` como cliente; carrito oculto al administrador |

---

## 1. Backend con base de datos, modelo de datos y lógica de negocio

**a) Cómo comprobar la conexión y el modelo.** Con MySQL encendido (XAMPP o el contenedor `nova-db`), al iniciar el backend aparece `Started NovaBackendApplication` y se crea la base `nova_backend_db` con 7 tablas: `usuarios`, `clientes`, `vendedores`, `administradores`, `productos`, `pedidos` y `pedido_items`. Se pueden ver en phpMyAdmin o con `docker exec -it nova-db mysql -uroot -proot -e "SHOW TABLES;" nova_backend_db`.

**b) Cómo comprobar la lógica de negocio.** La carpeta *03 Flujo de compras y ventas* de la colección de Postman ejecuta una compra completa y verifica cada regla (precio calculado por el servidor, descuento y devolución de stock, estados, permisos).

**c) Descripción del desarrollo.**

El backend es una aplicación Spring Boot 4 (Java 21) organizada por módulos (`auth`, `usuarios`, `clientes`, `vendedores`, `administradores`, `productos`, `pedidos`, `reportes`), cada uno con sus capas `controller`, `service`, `repository`, `model` y `dto`. La conexión a MySQL se configura en `application.properties` mediante variables de entorno con valores por defecto (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`), lo que permite ejecutar el mismo código contra XAMPP o contra el contenedor de Docker. Hibernate (`ddl-auto=update`) crea y actualiza las tablas a partir de las entidades.

**Modelo de datos** (derivado de los requerimientos: [tienda en línea con tres tipos de usuario, catálogo con stock, compras y ventas con seguimiento de estado]):
- `usuarios`: nombre, correo único, contraseña cifrada con BCrypt y rol (`CLIENTE`, `VENDEDOR`, `ADMINISTRADOR`).
- `clientes`, `vendedores`, `administradores`: perfil asociado a cada usuario según su rol (se crea y se elimina junto con el usuario).
- `productos`: código único, nombre, descripción, precio, stock, categoría, público e imagen.
- `pedidos` y `pedido_items`: cada pedido guarda cliente, vendedor (si fue una venta), dirección, método de pago, estado, total y fecha; cada ítem guarda una **copia** del nombre y precio del producto, de modo que el historial no cambia si el catálogo se modifica después.

**Lógica de negocio** (en los `service`, no en los controllers):
- **El precio nunca lo decide el cliente:** el pedido se calcula con el precio del producto en la base de datos.
- **Control de stock:** se validan *todas* las líneas antes de descontar; si falta stock responde 409 y no se modifica nada. Cancelar un pedido, o eliminar uno activo, devuelve el stock.
- **Estados del pedido:** `Pendiente → Enviado → Entregado`; se puede `Cancelado` hasta la entrega. El estado nunca retrocede.
- **Quién compra:** el cliente compra para sí mismo; el vendedor registra una venta a nombre de un cliente; el administrador no compra.
- **Visibilidad:** cada rol ve solo lo suyo (el administrador, todo; el cliente, sus compras; el vendedor, sus ventas).
- **Cuentas:** el registro público siempre crea un cliente; solo el administrador crea vendedores y administradores, y no puede eliminarse ni cambiarse el rol a sí mismo.

---

## 2. API REST con operaciones CRUD y Swagger

**a) Cómo comprobar.** Abrir `http://localhost:8080/swagger-ui.html`: se listan los 41 endpoints agrupados por módulo, cada uno con resumen y descripción de permisos y reglas. Se pueden ejecutar desde la propia página (ver el uso de **Authorize** más abajo). Equivalente en Postman: carpetas 02, 03 y 04.

**b) Explicación.**

Implementamos la API REST con Spring Web MVC: cada controller recibe la petición, delega en un service y devuelve objetos de respuesta (DTO, implementados como *records* de Java) con los códigos HTTP correspondientes: 200 lectura, 201 creación, 204 eliminación, y 400, 401, 403, 404 y 409 para errores. `ApiExceptionHandler` convierte todos los errores en un JSON `{ timestamp, error }` con el mensaje en español.

| Módulo | Operaciones CRUD |
|---|---|
| Productos | `GET` lista y por id (público), `POST`, `PUT`, `DELETE` (administrador), `PATCH /{id}/stock` (administrador y vendedor) |
| Pedidos | `GET` lista y por id (según rol), `POST` (cliente o vendedor), `PUT` y `DELETE` (administrador), `PATCH /{id}/estado` |
| Usuarios | `POST /registro` (público), `GET`, `POST`, `PUT`, `DELETE` (administrador) |
| Clientes / Vendedores / Administradores | CRUD completo (administrador) |
| Auth | `POST /login`, `GET /perfil`, `POST /refresh`, `PUT /perfil`, `PUT /password` |
| Reportes | `GET /resumen`, `/ventas-por-vendedor`, `/stock-bajo` |

**Documentación con Swagger.** Agregamos la dependencia `springdoc-openapi-starter-webmvc-ui` (versión 3.0.3, la línea compatible con Spring Boot 4). La clase `OpenApiConfig` define el título de la API y un esquema de seguridad *Bearer JWT*, que habilita el botón **Authorize**. Cada controller lleva `@Tag` (agrupación) y cada endpoint `@Operation` (resumen y descripción con el rol requerido y las reglas de negocio); los cuerpos de entrada llevan `@Schema(example = ...)`, de modo que "Try it out" ya trae datos válidos. `SecurityConfig` permite leer `/swagger-ui/**` y `/v3/api-docs/**`, pero los endpoints de la API siguen protegidos. Para probar: ejecutar `POST /api/auth/login`, copiar el `token`, pulsar **Authorize** y pegarlo.

---

## 3. Integración entre backend y frontend mediante la API REST

**a) Cómo comprobar.** Con los tres servicios encendidos: registrar un cliente, iniciar sesión, agregar un producto al carrito y finalizar la compra. En Swagger (`GET /api/pedidos` con el token del administrador) aparece el pedido y el stock del producto bajó.

**b) Justificación.**

Todo el tráfico del frontend pasa por un único módulo, `src/services/api.js`, que centraliza la URL base (`VITE_API_URL`, con valor por defecto `http://localhost:8080/api`), agrega la cabecera `Authorization: Bearer <token>` a las peticiones protegidas y traduce los errores del backend en mensajes para el usuario. Las funciones `usuarioDesdeApi`, `productoDesdeApi` y `pedidoDesdeApi` adaptan los DTO del backend al formato que usan las pantallas, de modo que los componentes no conocen detalles de la API. El navegador acepta la comunicación gracias a la configuración CORS del backend, que autoriza el origen del frontend (`localhost:5173`) y las cabeceras `Authorization` y `Content-Type`.

**Flujo de datos de una compra:**
1. El cliente completa el formulario y la pantalla llama a `api.crearPedido` con solo el código de cada producto y su cantidad.
2. Se envía `POST /api/pedidos` con el token en la cabecera.
3. El backend valida el token y el rol, calcula los precios desde la base de datos, valida y descuenta el stock y guarda el pedido.
4. Responde 201 con el pedido; el frontend vacía el carrito, vuelve a pedir el catálogo (para mostrar el stock real) y muestra la confirmación.

**Eficiencia:** el carrito y los favoritos viven en el navegador hasta la compra (no generan tráfico); el catálogo se pide al iniciar y se recarga solo después de operaciones que cambian el stock; cada acción corresponde a una sola petición; y si el backend no responde, la tienda muestra los productos locales en lugar de romperse.

---

## 4. Autenticación con roles y tokens JWT

**a) Cómo comprobar roles y permisos.** La carpeta *06 Seguridad* de Postman prueba que cada acción prohibida sea rechazada (401 sin sesión válida, 403 con sesión sin permiso). Ejemplo en Swagger: con el token de un cliente, `GET /api/usuarios` responde 403; con el del administrador, 200.

**b) Cómo comprobar generación, verificación y renovación.**
- *Generación:* `POST /api/auth/login` devuelve el token.
- *Verificación:* con token válido las rutas protegidas responden; con un token inválido o vencido responden 401 (incluso un token manipulado a mano).
- *Renovación:* `POST /api/auth/refresh` con un token vigente devuelve uno nuevo (carpeta 01 de Postman). Sin token o con token inválido responde 401.

**c) Descripción.**

Usamos autenticación sin estado (*stateless*) basada en JWT con la librería jjwt. Al iniciar sesión, `AuthService` verifica la contraseña contra el hash BCrypt y `JwtService` genera un token firmado que contiene el correo del usuario (*subject*), su rol, la fecha de emisión y la de vencimiento (8 horas, configurable con `JWT_EXPIRATION`). La firma usa una clave HMAC de 48 bytes definida en `app.jwt.secret` (en producción se entrega por la variable de entorno `JWT_SECRET`; el valor incluido en el repositorio es solo para desarrollo).

En cada petición, `JwtAuthenticationFilter` lee la cabecera `Authorization: Bearer`, valida la firma y el vencimiento y, si es correcto, registra al usuario con la autoridad `ROLE_<ROL>`. Un token inválido o vencido responde 401.

**Control de acceso en dos capas:**
1. `SecurityConfig` define qué rol puede llamar a cada ruta (por ejemplo, `/api/usuarios/**` solo ADMINISTRADOR; `GET /api/productos` público; `PATCH /api/productos/*/stock` administrador y vendedor). Sin sesión responde 401 y con sesión pero sin permiso, 403.
2. Los *service* aplican reglas más finas que dependen del dato: un cliente solo ve sus pedidos, un vendedor solo modifica sus ventas, un administrador no puede eliminarse a sí mismo.

**Renovación.** `POST /api/auth/refresh` entrega un token nuevo a quien presenta uno aún vigente. El rol se vuelve a leer de la base de datos, por lo que un cambio de rol se refleja al renovar, y si la cuenta fue eliminada responde 401. Un token ya vencido no se puede renovar: hay que iniciar sesión de nuevo.

**Medidas de seguridad:** contraseñas cifradas con BCrypt (nunca se devuelven en las respuestas); contraseña mínima de 8 caracteres; el registro público no permite elegir rol; cambio de contraseña que exige la contraseña actual (`PUT /api/auth/password`); CORS limitado al origen del frontend; mensajes de error sin detalles internos; y CSRF deshabilitado porque el servidor no usa cookies de sesión (el token viaja en una cabecera).

---

## 5. Gestión de sesiones en el frontend

**a) Cómo comprobar.** Iniciar sesión y presionar F5: la sesión continúa (sigue el botón "Salir" y la pantalla actual). Cerrar sesión la elimina. Para ver el vencimiento: modificar el token guardado o esperar su expiración; la tienda cierra la sesión sola y muestra "Tu sesión expiró".

**b) Explicación.**

El estado de autenticación vive en el hook `useShop` (variable `sesion`), que se inicializa leyendo `localStorage` (`novaSneakersUsuarioActivo`: id, nombre, correo, rol y token). Por eso la sesión **sobrevive a las recargas de página**. Las funciones `iniciarSesion`, `actualizarSesion` y `cerrarSesion` son las únicas que modifican esa sesión, y al cerrar sesión se borra el token y se guarda el carrito y los favoritos de ese usuario para su próximo ingreso (cada usuario conserva lo suyo, sin mezclarse con otros).

**Mantener la sesión segura.** Un *guardián de sesión* en `App.jsx` (apoyado en `utils/sesion.js`) protege el estado de autenticación:
- Lee la fecha de vencimiento del token. Si ya venció, cierra la sesión, avisa al usuario y lo envía al login.
- Cuando al token le queda la cuarta parte de su vida (o menos), lo **renueva automáticamente** con `POST /api/auth/refresh`, así un usuario activo no es expulsado en medio de una compra.
- Revisa al cargar la página, cada 30 segundos y cuando el usuario vuelve a la pestaña.
- Si cualquier petición protegida recibe un 401 (por ejemplo, el token fue anulado o la cuenta eliminada), `api.js` lo informa y la sesión se cierra. Los 401 de rutas públicas, como una contraseña incorrecta en el login, no cierran nada.

**Limitación a justificar.** El token se guarda en `localStorage`, que es accesible por JavaScript y por tanto vulnerable a XSS. Lo asumimos como decisión de un proyecto académico y lo mitigamos con tokens de vida corta, renovación, cierre automático, validación del token en **cada** petición en el servidor y sin guardar contraseñas en el navegador. En producción lo recomendable sería una cookie `HttpOnly`.

---

## 6. Restricciones de acceso a funcionalidades en el frontend

**a) Cómo comprobar.**
- Como visitante, intentar agregar al carrito, o abrir `/cuenta`, `/admin` o `/checkout`: te lleva a iniciar sesión.
- Como cliente o vendedor, abrir `/admin`: te devuelve al inicio.
- Como administrador, abrir `/checkout`: te devuelve al inicio, y el carrito no aparece en el encabezado.

**b) Explicación.**

Las restricciones se aplican en cuatro niveles:
1. **Rutas:** el componente `ProtectedRoute` envuelve las vistas sensibles y recibe la lista de roles permitidos. Sin sesión redirige a `/login` (recordando a dónde se quería ir para volver tras iniciar sesión); con sesión pero sin el rol adecuado, redirige al inicio. Los roles permitidos están definidos en un solo lugar (`constants/shop.js`).
2. **Acciones:** agregar al carrito pasa por `agregarConSesion` en `App.jsx`: exige sesión y rechaza al administrador con un aviso, porque ese perfil gestiona la tienda y no compra.
3. **Interfaz:** el encabezado muestra "Panel admin" solo al administrador y oculta el carrito para ese perfil; la página "Mi cuenta" muestra pestañas distintas según el rol.
4. **Servidor:** aunque alguien alterara el rol guardado en el navegador, el backend vuelve a verificar el rol del token en cada petición y responde 403. Así, el frontend ofrece una buena experiencia y el backend garantiza la seguridad real.

**Ejemplos de interfaces restringidas:**

| Interfaz | Visitante | Cliente | Vendedor | Administrador |
|---|---|---|---|---|
| `/admin` (productos, usuarios, pedidos) | Login | Inicio | Inicio | Acceso |
| `/carrito` y `/checkout` | Login | Acceso | Acceso (registra ventas) | Inicio |
| "Mis pedidos" en `/cuenta` | Login | Acceso | — | — |
| "Mis ventas" y "Productos y stock" en `/cuenta` | Login | — | Acceso (ajusta stock) | — |
| Botón "Agregar al carrito" | Lleva a login | Acceso | Acceso | Aviso: no compra |

---

## Qué verificar en tu computador

Este proyecto se probó con un servidor de prueba que usa los servicios reales del backend y con un navegador automatizado contra el frontend. Antes de entregar conviene comprobar en tu máquina lo que el entorno de desarrollo no permitía ejecutar:
1. Que el backend arranque con Swagger (`springdoc 3.0.3` con Spring Boot 4.0.8): `http://localhost:8080/swagger-ui.html`.
2. Que los tres contenedores levanten con `docker compose up --build`.
3. Las pruebas del frontend con `npm run test:run` (las de lógica de sesión ya se ejecutaron; las de pantallas requieren Vitest).
4. La colección de Postman completa con *Run collection*.
