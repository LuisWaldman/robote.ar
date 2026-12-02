# robote.ar

Prototipo web de robote.ar, una empresa que crea asistentes de inteligencia artificial para las PyMEs argentinas. Construido con Vue 3, TypeScript, Vue Router y Vite.

## Secciones

- `/` — portada con novedades y artículos de muestra.
- `/noticias/:slug` — detalle de cada artículo con URL permanente.
- `/bot/charly-el-cobrador` y `/bot/ines-la-analista` — chat web asociado al asistente correspondiente.
- `/bot/contacto` — chat web con el equipo de robote.ar.

El chat web y el panel de operadores ya se conectan al servidor de mensajería y Supabase. No hay generación de respuestas con IA ni integración con canales externos; los bots deben conectarse como clientes autenticados del servidor.

## Mensajería y acceso de operadores

El chat web y el panel `/mensajes` usan el servidor TypeScript ubicado en `../servidormensajero.typescript/`. Supabase Auth gestiona el acceso de operadores; el servidor administra la persistencia, permisos y entrega en vivo de los mensajes. Los visitantes del chat reciben una sesión temporal. La web no consulta directamente las tablas de mensajería.

El servidor no genera respuestas de IA. El perfil Charly responde solo en `/bot/charly-el-cobrador`; sus réplicas procesan una cola compartida sin duplicar respuestas. Inés y Contacto siguen para atención humana. WhatsApp, Instagram y correo no forman parte de la integración actual.

El worker de Charly vive en `../bot.robote.ar/`. Sus instrucciones documentan que los mensajes y el contexto reciente se envían al proveedor OpenAI-compatible configurado. No hay integración con facturación ni respuestas basadas en saldos o vencimientos.

Para desarrollo local:

1. Configurá y ejecutá el servidor siguiendo `../servidormensajero.typescript/README.md`.
2. Copiá `.env.example` a `.env.local` y configurá la URL/clave pública de Supabase y la URL del servidor.
3. Creá una cuenta de operador e inscribila en `messaging_operators` según la guía del servidor.
4. Ejecutá `npm install` y `npm run dev`.

La clave `VITE_SUPABASE_ANON_KEY` es pública y está limitada por las políticas de Supabase. Nunca uses aquí la clave `service_role`; esa credencial solo debe existir en el entorno privado del servidor.

Para habilitar el sitio desplegado, configurá las variables `VITE_SUPABASE_URL` y `VITE_MESSAGING_API_URL` y el secreto `VITE_SUPABASE_ANON_KEY` en GitHub Actions. El servidor debe permitir el origen exacto del sitio en `ALLOWED_ORIGINS`.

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
