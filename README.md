# Smart Economato · Rediseño

Una demo frontend que explora una nueva experiencia de usuario para Smart Economato, una aplicación de gestión de economatos desarrollada en equipo durante el ciclo de Desarrollo de Aplicaciones Web (DAW).

El [proyecto académico original](https://github.com/Pabloohdez/smart-economato-main) permanece separado. En aquel proyecto colaboré en el desarrollo frontend, el diseño de interfaces y la identidad visual. Esta propuesta es una revisión independiente del inventario y los escandallos, conservando el logo, los iconos y la paleta corporativa.

## Comparativa

![Inventario académico original y rediseño con Ant Design](docs/comparativa.jpg)

## Qué puedes probar

- Inventario con un gráfico interactivo del estado de las existencias, indicadores de stock y búsqueda por referencia, producto o proveedor.
- Filtros de familia y estado, ordenación, ficha lateral y edición de productos.
- Escandallos: búsqueda por ingrediente, consulta de costes, márgenes y fichas de recetas.
- Creación, modificación y eliminación de registros de demostración, con validación y confirmación de borrado.
- Persistencia local en el navegador y diseño adaptable a distintos tamaños de pantalla.

**Alcance:** todos los datos son ficticios. La demo no utiliza el backend ni la base de datos de la aplicación académica. El resto de módulos del menú se conserva solamente como contexto visual.

## Tecnologías

React · TypeScript · Ant Design · Vite · CSS. Las pruebas unitarias utilizan el runner de Node.js.

## Ejecutar en local

Requiere Node.js 22.12 o posterior y npm.

```bash
npm ci
npm run dev
```

```bash
npm test
npm run typecheck
npm run build
```

La demo utiliza `localStorage` para guardar cambios únicamente en el navegador.

## Seguridad y calidad
- Las versiones de las dependencias se fijan en `package-lock.json` y la instalación reproducible utiliza `npm ci`.
- Los iconos del menú se renderizan como SVG declarativos de React, sin insertar HTML crudo.
- Los datos locales se validan y la demo contempla guardados corruptos o inaccesibles. No introducir datos reales ni credenciales.

Comprobaciones locales (24 de diciembre de 2026): Gitleaks en el historial, Semgrep en el código TypeScript y `npm audit`/Trivy en las dependencias. Se trata de un control puntual, no una certificación de seguridad. Las pruebas unitarias y la compilación comprueban además los flujos básicos y los casos de almacenamiento inválido.

Para repetir la comprobación de dependencias:

```bash
npm ci
npm audit
npm test
npm run build
```

## Reconocimientos

Smart Economato nació como trabajo colaborativo. Esta propuesta no reemplaza ni modifica el repositorio académico original. El logo y la identidad visual pertenecen al proyecto original.
