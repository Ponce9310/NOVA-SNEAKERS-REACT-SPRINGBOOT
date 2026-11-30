# Nova Backend

Backend académico de **Nova Sneakers** (tienda de zapatillas) construido con un único proyecto Spring Boot, Java 21, Maven y MySQL (XAMPP). Sigue la misma estructura y estilo del backend de referencia Belmonte y está pensado para conectarse con el frontend React `NOVA-SNEAKERS-REACT`.

> Nota de arquitectura: los módulos están organizados dentro de una única aplicación desplegable (monolito modular), igual que en Belmonte.

## Módulos

| Módulo | Qué hace | Capas |
|---|---|---|
| `auth` | Inicio de sesión y JWT | controller, service, repository, model, dto |
| `usuarios` | Registro y gestión de cuentas (con su perfil) | todas |
| `clientes`, `vendedores`, `administradores` | Perfil de cada tipo de usuario | todas |
| `productos` | Catálogo de zapatillas y stock | todas |
| `pedidos` | Compras y ventas, con sus ítems y estados | todas |
| `reportes` | Resúmenes calculados (no tienen tabla propia) | controller, service, dto |
| `config` | `SecurityConfig`, `JwtAuthenticationFilter`, `ApiExceptionHandler`, `DatosDemo` | — |

## Requisitos

- JDK 21
- Maven (o el Maven Wrapper incluido: `mvnw` / `mvnw.cmd`)
- MySQL de XAMPP (host `localhost:3306`, usuario `root`, sin contraseña)

## Cómo ejecutar

1. Abre XAMPP e inicia **MySQL**.
2. En la carpeta del proyecto ejecuta `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
3. La base `nova_backend_db` se crea sola (`createDatabaseIfNotExist=true`) y las tablas las crea Hibernate. El servidor queda en `http://localhost:8080`.

Se pueden definir `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION` y `DATOS_DEMO` como variables de entorno. `JWT_SECRET` debe ser Base64 de al menos 32 bytes; la que trae `application.properties` es **solo para estudio**.

Si tu XAMPP trae un MariaDB antiguo y aparece `Unknown system variable 'transaction_isolation'`, cambia la URL en `application.properties` por la línea `jdbc:mariadb://...` que está comentada (el driver ya viene incluido).

## Cuentas demo

Al iniciar se crean (si no existen) una cuenta por rol, con su perfil, y el catálogo de 44 productos del frontend (solo si la tabla `productos` está vacía). Se desactivan con `app.datos-demo=false`. Son las mismas credenciales del frontend.

| Correo | Contraseña | Rol |
|---|---|---|
| admin@novasneakers.cl | Admin123 | ADMINISTRADOR |
| vendedor@novasneakers.cl | Vendedor123 | VENDEDOR |
| usuario@novasneakers.cl | Usuario123 | CLIENTE |

## Endpoints por módulo y rol

| Módulo | Endpoint | Quién puede |
|---|---|---|
| Auth | `POST /api/auth/login` | público |
| Auth | `GET /api/auth/perfil` | cualquiera con token |
| Auth | `POST /api/auth/refresh` (devuelve un token nuevo; el actual debe seguir vigente) | cualquiera con token |
| Auth | `PUT /api/auth/perfil` body `{ "nombre": "..." }` (cambia mi nombre) | cualquiera con token |
| Auth | `PUT /api/auth/password` body `{ "passwordActual", "passwordNueva" }` (mínimo 8 caracteres; 400 si la actual no coincide) | cualquiera con token |
| Usuarios | `POST /api/usuarios/registro` (siempre crea `CLIENTE`) | público |
| Usuarios | `POST /api/usuarios` (cualquier rol + su perfil) | ADMINISTRADOR |
| Usuarios | `GET /api/usuarios`, `GET /api/usuarios/{id}` | ADMINISTRADOR |
| Usuarios | `PUT /api/usuarios/{id}` (nombre, correo y rol opcional) | ADMINISTRADOR |
| Usuarios | `DELETE /api/usuarios/{id}` (borra también su perfil) | ADMINISTRADOR |
| Clientes / Vendedores / Administradores | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` en `/api/clientes`, `/api/vendedores`, `/api/administradores` | ADMINISTRADOR |
| Productos | `GET /api/productos`, `GET /api/productos/{id}` | público |
| Productos | `POST /api/productos`, `PUT /api/productos/{id}`, `DELETE /api/productos/{id}` | ADMINISTRADOR |
| Productos | `PATCH /api/productos/{id}/stock` body `{ "stock": 40 }` | ADMINISTRADOR, VENDEDOR |
| Pedidos | `POST /api/pedidos` | CLIENTE, VENDEDOR |
| Pedidos | `GET /api/pedidos`, `GET /api/pedidos/{id}` | cada rol ve lo suyo |
| Pedidos | `PATCH /api/pedidos/{id}/estado` body `{ "estado": "Enviado" }` | ver reglas |
| Pedidos | `PUT /api/pedidos/{id}`, `DELETE /api/pedidos/{id}` | ADMINISTRADOR |
| Reportes | `GET /api/reportes/resumen` | ADMINISTRADOR (todo), VENDEDOR (sus ventas) |
| Reportes | `GET /api/reportes/ventas-por-vendedor` | ADMINISTRADOR |
| Reportes | `GET /api/reportes/stock-bajo` (5 unidades o menos) | ADMINISTRADOR, VENDEDOR |

Respuestas: `GET` 200, `POST` 201, `DELETE` 204. Los errores devuelven siempre `{ "timestamp", "error" }` con el mensaje en español: 400 datos inválidos, 401 sin sesión o token inválido, 403 sin permiso, 404 no existe, 409 acción no permitida en el estado actual.

## Ejemplos de cuerpo

Login: `POST /api/auth/login` → `{ "correo": "admin@novasneakers.cl", "password": "Admin123" }` devuelve `{ token, tipo, id, nombre, correo, rol }`. Usa el token como *Bearer Token*.

Compra de un cliente (`POST /api/pedidos`; nombre y correo salen de su cuenta):

```json
{
  "direccion": "Av. Providencia 1234, Santiago",
  "metodoPago": "Tarjeta de crédito o débito (simulado)",
  "items": [ { "codigoProducto": "NS-001", "cantidad": 2 } ]
}
```

Venta de un vendedor: igual, pero con `"nombre"` y `"correo"` del cliente.

## Reglas de negocio

- **Registro:** el registro público siempre crea `CLIENTE`; el rol no se puede elegir. Vendedores y administradores los crea el administrador. El correo se guarda en minúsculas y sin espacios.
- **Cuentas:** el administrador no puede eliminarse ni cambiar su propio rol. Al cambiar el rol de un usuario, su perfil se reemplaza por el del nuevo rol.
- **Productos:** el código es único (409 si se repite). Categorías: Running, Urbanas, Basketball, Training. Público: Unisex, Mujer, Niños. Precio mayor a 0 y stock de 0 o más. Si no se indica imagen, se usa la genérica.
- **Compra:** el precio siempre se toma del producto en la base de datos, nunca de la petición. Las líneas repetidas se suman. Se valida el stock de **todas** las líneas antes de descontar (409 si falta). Al confirmar, el stock se descuenta y el pedido queda `Pendiente`.
- **Quién compra:** el cliente compra para sí mismo; el vendedor registra una venta a nombre de un cliente; el administrador no compra.
- **Estados:** `Pendiente` → `Enviado` → `Entregado`; se puede `Cancelado` hasta antes de la entrega. El estado nunca retrocede y `Entregado`/`Cancelado` son finales (409).
- **Cancelar:** devuelve el stock al catálogo. Eliminar un pedido activo (`Pendiente` o `Enviado`) también lo devuelve.
- **Permisos de pedidos:** el cliente ve sus compras (y las ventas hechas a su correo) y solo puede cancelar las suyas que estén pendientes; el vendedor ve y cambia el estado solo de sus ventas; el administrador ve y gestiona todo.
- **Reportes:** las ventas canceladas no suman a ventas totales, unidades ni ticket promedio.

## Pruebas rápidas de Postman

Importa `postman/Nova_API.postman_collection.json` (101 peticiones con comprobaciones automáticas; la variable `baseUrl` ya apunta a `http://localhost:8080`). Los Login de la carpeta 01 guardan un token por rol (admin, vendedor, cliente), así que no hace falta volver a iniciar sesión para cambiar de rol. Para ejecutarla completa: clic derecho sobre la colección → **Run collection**. Guía completa: `GUIA-PASO-A-PASO.md` (en la carpeta raíz del proyecto).

1. `Login admin` → `GET /api/productos` (también funciona sin token) → `GET /api/reportes/stock-bajo`.
2. `Login cliente` → `POST /api/pedidos` (compra) → `GET /api/pedidos` → revisa que el stock bajó en `GET /api/productos/1`.
3. Con el mismo cliente, `PATCH /api/pedidos/{id}/estado` con `Cancelado` → el stock vuelve.
4. `Login vendedor` → `POST /api/pedidos` con datos de cliente → `PATCH /api/productos/1/stock` → `GET /api/reportes/resumen`.
5. `Login admin` → `POST /api/usuarios` con rol `VENDEDOR` → `GET /api/reportes/ventas-por-vendedor`.
6. Con token de cliente, `GET /api/usuarios` debe responder 403.

## Pruebas automáticas

`NovaBackendApplicationTests` (`contextLoads`) arranca el contexto completo, así que **requiere MySQL encendido**, igual que en el proyecto de referencia.
