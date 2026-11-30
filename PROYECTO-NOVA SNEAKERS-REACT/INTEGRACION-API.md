# Integración API

El frontend utiliza `src/services/api.js` para comunicarse con Spring Boot.

- API base: `http://localhost:8080/api` (configurable con `VITE_API_URL`).
- Login: `POST /auth/login`; el JWT se conserva en la sesión local y se envía como `Authorization: Bearer ...`.
- Registro: `POST /usuarios/registro`.
- Catálogo: `GET /productos`; las operaciones CRUD se sincronizan con la API.
- Pedidos: `GET /pedidos`, `POST /pedidos` y `PATCH /pedidos/{id}/estado`.
- Usuarios de administración: `GET/POST /usuarios`, `PUT/DELETE /usuarios/{id}`.

El adaptador convierte las respuestas de Java al formato que ya utiliza la interfaz React, evitando cambiar los componentes visuales.
