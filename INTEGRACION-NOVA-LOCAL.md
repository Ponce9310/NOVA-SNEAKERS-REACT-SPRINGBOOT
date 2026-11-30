# NOVA SNEAKERS – Integración local React + Spring Boot + MySQL

## Arquitectura

- Frontend: React 18 + Vite (`http://localhost:5173`).
- Backend: Java 21 + Spring Boot (`http://localhost:8080`).
- Base de datos: MySQL/MariaDB local de XAMPP (`localhost:3306`).
- Comunicación: API REST con JSON y JWT Bearer.

## Requisitos

1. JDK 21.
2. Node.js LTS y npm.
3. XAMPP con MySQL iniciado.
4. IntelliJ IDEA y VS Code (recomendados).

## 1. Preparar MySQL en XAMPP

1. Abre XAMPP Control Panel.
2. Inicia **MySQL** (Apache no es necesario para esta aplicación).
3. Entra a `http://localhost/phpmyadmin`.
4. Crea una base de datos llamada `nova_backend_db`, con cotejamiento `utf8mb4_unicode_ci`.
5. El backend usa por defecto `root` sin contraseña, que es la configuración habitual de XAMPP local. Si tu instalación tiene contraseña, configura `DB_PASSWORD` en las variables de entorno de ejecución.

También se incluye `database/nova_backend_db.sql` para crear la base vacía.

## 2. Iniciar el backend

1. Abre la carpeta `PROYECTO-NOVA-BACKEND` en IntelliJ IDEA.
2. Comprueba que el proyecto utiliza **Java 21**.
3. Ejecuta `NovaBackendApplication.java` o, desde CMD en la carpeta del backend:

   ```bat
   .\mvnw.cmd spring-boot:run
   ```

4. Espera a que Spring Boot indique que inició correctamente. La primera ejecución puede tardar mientras Maven descarga dependencias.
5. Hibernate crea/actualiza las tablas automáticamente (`spring.jpa.hibernate.ddl-auto=update`).
6. Con `DATOS_DEMO=true` se crean cuentas y catálogo de ejemplo si las tablas están vacías.

### Cuentas de demostración

| Perfil | Correo | Contraseña |
|---|---|---|
| Administrador | admin@novasneakers.cl | Admin123 |
| Vendedor | vendedor@novasneakers.cl | Vendedor123 |
| Cliente | usuario@novasneakers.cl | Usuario123 |

Las contraseñas se guardan cifradas con BCrypt. El registro público siempre crea clientes.

## 3. Iniciar React

1. Abre la carpeta `NOVA-SNEAKERS-REACT` en VS Code.
2. Abre una terminal en esa carpeta.
3. Ejecuta:

   ```bat
   npm install
   npm run dev
   ```

4. Abre la dirección que muestra Vite, normalmente `http://localhost:5173`.

La URL de backend por defecto ya está configurada en `src/services/api.js`. Si necesitas cambiarla, copia `.env.example` a `.env` y configura `VITE_API_URL=http://localhost:8080/api`. Reinicia Vite después de modificar `.env`.

## 4. Pruebas funcionales recomendadas

1. Con MySQL y backend iniciados, abre React.
2. Comprueba que el catálogo se carga desde la API.
3. Inicia sesión como cliente y realiza un registro nuevo.
4. Agrega productos al carrito y confirma un pedido con dirección.
5. Comprueba en phpMyAdmin las tablas `usuarios`, `productos`, `pedidos` y `pedido_items` (los nombres físicos pueden variar según las entidades JPA).
6. Comprueba que el stock disminuye al comprar y vuelve a aumentar si se cancela un pedido pendiente.
7. Inicia sesión como administrador y prueba crear, editar y eliminar productos y administrar usuarios.
8. Inicia sesión como vendedor y prueba consultar sus ventas y actualizar stock.

## Qué queda local en el navegador

El carrito y los favoritos permanecen en `localStorage` para mantener el alcance sencillo del proyecto. Usuarios, autenticación, catálogo, stock y pedidos se gestionan mediante el backend y MySQL. El pago es simulado; no existe una pasarela de pago.

## Solución de problemas

- **Error de conexión o catálogo de ejemplo:** confirma que MySQL y Spring Boot estén iniciados y que el backend responda en `http://localhost:8080`.
- **Error CORS:** utiliza exactamente `http://localhost:5173` o `http://127.0.0.1:5173`. Esos orígenes están permitidos en `SecurityConfig`.
- **Access denied de MySQL:** revisa usuario/contraseña de XAMPP y configura `DB_USERNAME` / `DB_PASSWORD`.
- **Error de controlador JDBC o aislamiento en MariaDB:** si tu versión de XAMPP no es compatible con la URL MySQL, cambia `spring.datasource.url` en `application.properties` por `jdbc:mariadb://localhost:3306/nova_backend_db?createDatabaseIfNotExist=true`.
- **Token vencido o 401:** cierra sesión e inicia sesión nuevamente.

Este proyecto está preparado para ejecución local académica, no para despliegue productivo.
