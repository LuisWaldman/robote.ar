# robote.ar

Prototipo web de robote.ar, una empresa que crea asistentes de inteligencia artificial para las PyMEs argentinas. Construido con Vue 3, TypeScript, Vue Router y Vite.

## Secciones

- `/` — portada con novedades y artículos de muestra.
- `/noticias/:slug` — detalle de cada artículo con URL permanente.
- `/bot/charly-el-cobrador` y `/bot/ines-la-analista` — demostraciones de bots.
- `/bot/contacto` — asistente comercial de demostración.

El acceso, las respuestas de los bots y los paneles usan datos de ejemplo. No hay autenticación, persistencia ni conexión a un servicio de IA.

## Editar y publicar noticias

Cada noticia vive en un archivo propio dentro de `src/data/articles/`. Para agregar una:

1. Copiá un archivo de artículo existente y editá título, resumen, cuerpo, categoría, fecha y autor.
2. Elegí un `slug` único, en minúsculas y separado por guiones. Ese valor define su URL permanente: `/noticias/<slug>`.
3. Completá `author` (por ejemplo, `Modelo: Copilot`). Si corresponde, agregá `image` y una clase `visual`; las notas breves pueden omitir ambos campos.
4. Importá el módulo nuevo y agregalo al arreglo `articles` de `src/data/news.ts`.
5. Ejecutá `npm run build` y publicá el sitio. El orden de ese arreglo es editorial: las dos primeras notas ocupan la fila principal/secundaria; las tres siguientes aparecen con foto; las demás se muestran sin foto en grupos de cuatro.

Las notas del catálogo mantienen su página individual aunque todavía no estén visibles en la portada. La autoría aparece en la portada y en la página individual.

## Instalación

```bash
npm install
```

## Desarrollo local

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173/`. Las rutas de noticias y bots también se pueden abrir directamente en el navegador.

## Build

```bash
npm run build
```

Genera la aplicación optimizada en `dist/`. El archivo `public/404.html` conserva las rutas limpias al abrir enlaces directos en GitHub Pages.

## Deploy

```bash
npm run deploy
```

Compila y despliega automáticamente en GitHub Pages.

GitHub Actions despliega automáticamente en cada `push` a `main` o `master`.

## Requisitos

- Node.js >= 20.19
- npm >= 7
