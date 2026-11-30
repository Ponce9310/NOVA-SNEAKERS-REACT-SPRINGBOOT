# Pruebas automatizadas de NOVA SNEAKERS

El proyecto utiliza **Vitest** y **React Testing Library**. Las pruebas están agrupadas por responsabilidad dentro de `src/test/`.

## Estructura

```text
src/test/
├── components/
│   ├── base-components.test.jsx
│   ├── CommunityForm.test.jsx
│   └── ContactForm.test.jsx
├── features/
│   └── useShop.test.jsx
├── integration/
│   └── app.test.jsx
├── pages/
│   ├── AuthPages.test.jsx
│   └── CartFavorites.test.jsx
├── routes/
│   └── ProtectedRoute.test.jsx
├── utils/
│   └── storage.test.js
└── setup.js
```

## Qué se comprueba

- **Componentes:** encabezado, tarjetas de productos, formularios de contacto y comunidad, y componentes pequeños.
- **Páginas:** registro, inicio de sesión, carrito y favoritos.
- **Funciones de tienda:** agregar productos, respetar stock, alternar favoritos y persistir cambios.
- **Rutas:** impedir el acceso a la cuenta cuando no hay una sesión activa.
- **Utilidades:** cálculos, validaciones, filtros, formato de precios y almacenamiento local.
- **Integración:** navegación y flujos principales de las páginas de la aplicación.

## Cómo ejecutar las pruebas

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
npm run test:run
```

Para ejecutar Vitest en modo interactivo (vuelve a correr las pruebas al guardar cambios):

```bash
npm test
```

Para ejecutar un archivo específico:

```bash
npx vitest run src/test/pages/AuthPages.test.jsx
```

## Importante

Las pruebas automatizadas verifican el comportamiento del código en un entorno de pruebas. No reemplazan la comprobación manual en el navegador. La compra del proyecto sigue siendo demostrativa y no procesa pagos reales.
