# Arquitectura de NOVA SNEAKERS

El proyecto utiliza React 18, React Router DOM 6, Vite 6 y Vitest 2. La organización separa responsabilidades por capas y aplica Atomic Design a los componentes de interfaz donde aporta valor.

## Estructura

- `src/main.jsx`: punto de entrada; registra estilos y monta React dentro de `BrowserRouter`.
- `src/App.jsx`: componente raíz; inicializa el estado compartido de tienda y delega la navegación.
- `src/routes/AppRoutes.jsx`: definición centralizada de rutas públicas y protegidas.
- `src/pages/`: una vista por archivo (inicio, catálogo, detalle, carrito, favoritos, cuenta, checkout, blog, contacto y administración).
- `src/layouts/`: plantilla compartida que compone encabezado, contenido principal y pie de página.
- `src/components/atoms/`: elementos básicos, como controles y componentes mínimos. `Button.jsx` es el botón reutilizable compartido por formularios, acceso y tarjetas de productos.
- `src/components/molecules/`: componentes compuestos, como formularios y encabezados de página.
- `src/components/organisms/`: bloques funcionales mayores, como Header, Footer y ProductCard.
- `src/hooks/`: lógica reutilizable de estado; `useShop` centraliza carrito y favoritos.
- `src/data/`: datos del catálogo y artículos del blog.
- `src/utils/`: funciones auxiliares y almacenamiento local. `pedidos.js` agrupa las consultas puras sobre pedidos (ventas por vendedor, compras por cliente, resúmenes y ranking).
- `src/styles/estilos/`: el CSS del diseño original dividido en 11 archivos numerados (`00-base.css` … `10-catalogo-detalle-final.css`). `index.js` los carga en orden, porque las capas posteriores sobrescriben a las anteriores: no se debe reordenar.
- `src/styles/ajustes-react.css`: ajustes propios de la versión React, cargados al final.
- `src/constants/`: claves de localStorage compartidas (`CLAVES`).
- `src/test/`: pruebas de la aplicación y componentes.

## Atomic Design

Se aplica como criterio de organización, no como obligación de crear un archivo por cada etiqueta HTML. Los átomos son controles básicos; las moléculas combinan controles para tareas concretas; los organismos forman bloques completos de interfaz. Las páginas se organizan en `pages/` y el layout compartido funciona como plantilla.

## Navegación

`main.jsx` monta `BrowserRouter`. `AppRoutes.jsx` define las rutas con `Routes` y `Route`. `routes/ProtectedRoute.jsx` exige sesión activa y, con la prop `roles`, restringe por perfil (las rutas `/admin/*` solo admiten `Administrador`).

## Comandos

```bash
npm install
npm run dev
npm run build
npm run test:run                                   # todas las pruebas
npx vitest run src/test/components                 # solo componentes
npx vitest run src/test/integration                # flujos de la app
npx vitest run src/test/utils/storage.test.js      # utilidades
```

Las pruebas cubren los comportamientos expresamente definidos en los archivos de test; no equivalen a una garantía de ausencia total de errores.

## Mi cuenta por perfil

`pages/Account.jsx` muestra pestañas distintas según el rol de la sesión activa:

- **Usuario:** resumen, historial de sus pedidos, favoritos y perfil.
- **Vendedor:** indicadores de sus ventas (total, cantidad, unidades, ticket promedio), tabla de ventas con búsqueda, ranking de productos y stock bajo. Un vendedor registra una venta finalizando una compra en `/checkout`; el pedido queda asociado a su correo. También puede cargar ventas de ejemplo.
- **Administrador:** visión global de la tienda, ventas por vendedor y acceso al panel `/admin`.

Todos pueden editar su nombre y cambiar su contraseña en "Mi perfil". Los bloques de cada rol son organismos (`PanelUsuario`, `PanelVendedor`, `PanelAdministrador`, `PerfilForm`) y reutilizan las moléculas `StatCard` y `PedidosTabla`.

## Interacciones por perfil (v5)

Cuentas de demostración (se crean solas en la primera visita): `admin@novasneakers.cl / Admin123`, `vendedor@novasneakers.cl / Vendedor123`, `usuario@novasneakers.cl / Usuario123`.

| Acción | Visitante | Usuario | Vendedor | Administrador |
| --- | --- | --- | --- | --- |
| Ver catálogo, detalle, blog, favoritos | Sí | Sí | Sí | Sí |
| Agregar al carrito / `/carrito` / `/checkout` | Va a `/login` y vuelve | Sí | Sí (registra la venta a nombre de un cliente) | No (gestiona la tienda) |
| Ver sus pedidos y cancelar uno pendiente | — | Sí | — | — |
| Mis ventas, cambiar su estado, editar stock | — | — | Sí | — |
| `/admin`: productos (alta, edición, baja), usuarios (alta, perfil, baja), pedidos (estado) | — | — | — | Sí |

- **Registro público:** siempre crea clientes. Vendedores y administradores los crea el administrador en `/admin/usuarios`.
- **Catálogo vivo:** `useShop` siembra `localStorage` con `data/products.js` y desde entonces el catálogo se edita desde `/admin/productos`. Para volver a los datos del archivo existe "Restablecer catálogo de ejemplo" (o limpiar el almacenamiento del sitio).
- **Compra:** `Checkout` valida stock, crea el pedido (`Pendiente`), descuenta stock y vacía el carrito. El estado solo avanza (Pendiente → Enviado → Entregado); cancelar devuelve el stock.
- **Carrito por cliente:** al cerrar sesión se guarda el carrito y los favoritos de esa cuenta y se recuperan al volver a entrar.
- **Archivos nuevos:** `utils/usuarios.js`, `utils/catalogo.js`, `hooks/usePedidos.js`, `components/organisms/Admin{Productos,Usuarios,Pedidos}.jsx`, `components/molecules/{EstadoPedido,CampoFormulario}.jsx`, `styles/estilos/12-interacciones.css`.

Límite importante: es una demostración sin backend. Las contraseñas se guardan en texto plano en `localStorage` y los permisos se aplican solo en el navegador; no deben usarse así en producción.
