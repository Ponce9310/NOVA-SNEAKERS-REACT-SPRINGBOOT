NOVA SNEAKERS - VERSION INTEGRADA

Contenido:
- frontend/NOVA-SNEAKERS-REACT: React + Vite, conectado al backend.
- backend/PROYECTO-NOVA-BACKEND: Java 21 + Spring Boot + JWT + JPA.
- INTEGRACION-NOVA-LOCAL.md: instrucciones completas para XAMPP, IntelliJ y VS Code.

ORDEN DE INICIO:
1) Iniciar MySQL desde XAMPP.
2) Ejecutar Spring Boot en puerto 8080.
3) En frontend, ejecutar npm install y npm run dev.
4) Abrir http://localhost:5173.

Cuentas de prueba:
Administrador: admin@novasneakers.cl / Admin123
Vendedor: vendedor@novasneakers.cl / Vendedor123
Cliente: usuario@novasneakers.cl / Usuario123

Importante: Es una integración para uso académico local. Los pagos son simulados.
La validación de sintaxis JavaScript/JSX se realizó correctamente. No fue posible
completar las compilaciones Maven/npm en este entorno porque no se pudo acceder a
Maven Central/npm para descargar dependencias. Ejecuta los pasos anteriores en tu PC
con conexión a internet para que Maven y npm instalen lo necesario.

----------------------------------------------------------------
NUEVO: DOCKER Y SWAGGER
- Todo con un comando (desde esta carpeta, con Docker Desktop abierto):
      docker compose up --build
  Tienda: http://localhost:5173  |  Swagger: http://localhost:8080/swagger-ui.html
- Guía paso a paso: DOCKER-Y-SWAGGER.md
- Para aprender a levantar todo parte por parte (BD -> backend -> frontend -> Postman -> Docker): GUIA-PASO-A-PASO.md
- Colección de Postman con flujos y pruebas automáticas: backend/PROYECTO-NOVA-BACKEND/postman/Nova_API.postman_collection.json
- Informe de cumplimiento de la rúbrica (con las explicaciones redactadas de cada punto): INFORME-RUBRICA.md
