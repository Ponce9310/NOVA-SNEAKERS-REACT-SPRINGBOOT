# NOVA SNEAKERS – React

## Arquitectura del proyecto

La aplicación está organizada por responsabilidades: páginas, rutas, layout, hooks, utilidades y componentes clasificados siguiendo los niveles de Atomic Design cuando corresponde. Consulta [ARQUITECTURA.md](./ARQUITECTURA.md) para conocer la estructura y la responsabilidad de cada carpeta.

## Instalación y ejecución

```bash
npm install
npm run dev
```

## Pruebas automatizadas

```bash
npm run test:run                                   # todas las pruebas
npx vitest run src/test/components                 # solo componentes
npx vitest run src/test/integration                # flujos de la app
npx vitest run src/test/utils/storage.test.js      # utilidades
```

---


Proyecto académico de tienda de zapatillas adaptado desde el sitio HTML, CSS y JavaScript de la EA1. La prioridad de esta versión es conservar la identidad visual original y organizar la interfaz en componentes React fáciles de leer y explicar. Se eliminaron las importaciones CSS duplicadas que provocaban el error de Vite con `@import`.

## Requisitos

- Node.js LTS instalado (incluye npm).
- Visual Studio Code o cualquier editor.
- Navegador actualizado.
- Conexión a Internet para descargar dependencias la primera vez y para cargar las fuentes de Google Fonts.

## Instalación y ejecución en Windows

1. Descomprime el ZIP en una carpeta local, por ejemplo `Documentos/NOVA-SNEAKERS-REACT`.
2. Abre esa carpeta en Visual Studio Code.
3. Abre **Terminal → Nueva terminal**.
4. Confirma que la terminal está ubicada en la carpeta que contiene `package.json`.
5. Ejecuta una vez:

   ```bash
   npm install
   ```

6. Para iniciar el sitio:

   ```bash
   npm run dev
   ```

7. Abre la URL que muestra Vite, normalmente `http://localhost:5173/`.
8. Para detenerlo, vuelve a la terminal y presiona `Ctrl + C`.

No ejecutes `npm install` en cada inicio; normalmente solo necesitas `npm run dev` después de la primera instalación.

## Pruebas automatizadas

Ejecutar todas las pruebas una vez:

```bash
npm run test:run
```

Ejecutar Vitest en modo interactivo:

```bash
npm test
```

Comprobar que la aplicación se compila para producción:

```bash
npm run build
```

Los casos manuales para revisar visualmente y probar los flujos principales están en `PRUEBAS-MANUALES.md`.

## Estructura del proyecto

```text
NOVA-SNEAKERS-REACT/
├── public/
│   ├── img/                 # Imágenes originales de la EA1
│   └── video/               # Video de presentación del blog
├── src/styles/estilos/      # CSS original dividido por secciones (00-base … 10-final)
├── src/styles/ajustes-react.css # Ajustes de estilo propios de React
├── src/
│   ├── components/          # Atomic Design: atoms, molecules y organisms
│   ├── data/products.js     # Catálogo de productos de demostración
│   ├── test/                # Pruebas automatizadas de componentes y flujos
│   ├── utils/storage.js     # Cálculos, filtros, validaciones y persistencia local
│   ├── App.jsx              # Rutas y páginas principales
│   ├── (ver src/styles/ajustes-react.css)
│   └── main.jsx             # Punto de entrada de React
├── ERS/                    # Documento de requisitos incluido en el proyecto
├── PRUEBAS-MANUALES.md
├── package.json
└── vite.config.js
```

## Rutas principales

- `/` — Inicio
- `/productos` — Catálogo con filtros, búsqueda, ordenamiento y carrusel circular
- `/producto/NS-001` — Detalle de producto (el código puede variar)
- `/carrito` — Carrito y modificación de cantidades
- `/favoritos` — Productos favoritos
- `/registro` y `/login` — Registro e inicio de sesión de demostración
- `/cuenta` — Cuenta protegida por inicio de sesión
- `/checkout` — Confirmación de compra simulada
- `/nosotros`, `/blog`, `/blog/1`, `/blog/2`, `/contacto`
- `/admin`, `/admin/productos`, `/admin/usuarios`, `/admin/pedidos`, `/admin/pedidos/:id` — Gestión de catálogo, cuentas y pedidos (solo Administrador). Ver permisos por perfil en `ARQUITECTURA.md`

## Decisiones y límites importantes

- Los datos se guardan en `localStorage` del navegador. Si se limpia el almacenamiento del sitio, se borran las cuentas, favoritos, carrito y pedidos de prueba.
- El registro e inicio de sesión son **demostrativos**. No hay backend, base de datos remota, cifrado de contraseñas ni recuperación real de cuentas.
- El checkout registra un pedido local de demostración. No procesa pagos ni envía pedidos a una tienda real.
- El formulario de contacto valida los campos en el navegador y muestra una confirmación, pero no envía correo electrónico.
- El panel administrativo es local y de demostración; no debe tratarse como un sistema con seguridad de producción.
- El video del blog utiliza el archivo local `public/video/nova-sneakers-showcase.mp4` y se reproduce en silencio y en bucle, sujeto a las políticas del navegador.

## Tecnologías

React, React Router, Vite, CSS, Bootstrap (para utilidades de tabla), Vitest, Testing Library y jsdom.


### Botón reutilizable

El componente `src/components/atoms/Button.jsx` centraliza la estructura de los botones. Se reutiliza en `ProductCard`, `CommunityForm`, `ContactForm`, `Login` y `Register`, recibiendo texto, tipo, clases, estado deshabilitado y acciones mediante props.
