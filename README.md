# ChangoTube

Explorador de videos en español. Next.js 16 App Router, React 19, TypeScript estricto, Lucide, CSS y Node 24. Las portadas del catálogo son fotografías ilustrativas. La disponibilidad depende de YouTube, el propietario y la red.

## Instalación

Usa Node 24 y npm 11. Desde la carpeta con package.json ejecuta

```sh
npm ci
cp .env.example .env.local
npm run dev
```

En Windows puedes copiar el archivo con Copy-Item. Abre http://localhost:3000. Para el modo de producción detén primero el servidor de desarrollo y ejecuta `npm run build` y después `npm start`.

## Conectar YouTube

1. En [Google Cloud](https://console.cloud.google.com/apis/library/youtube.googleapis.com) selecciona un proyecto y habilita YouTube Data API v3.
2. En Credenciales crea una clave restringida a esa API. Si tienes salida fija, limita también las IP del servidor. Coloca el valor en YOUTUBE_API_KEY dentro de .env.local. Nunca uses NEXT_PUBLIC_ ni subas ese archivo al repositorio. Reinicia Next.
3. En Configuración revisa el diagnóstico. La búsqueda consulta Google desde el servidor. El navegador necesita su propio acceso al iframe de YouTube, miniaturas y medios. El iframe no requiere la clave de búsqueda. Si la red impide cargarlo, consulta al administrador.
4. Busca un canal, prueba filtros, avanza de página y abre un video con inserción autorizada. Comprueba controles, historial al iniciar y avance de cola al terminar. Los controles de pantalla completa, audio, velocidad y Picture-in-Picture dependen del reproductor, navegador y dispositivo.

Sin clave, Inicio y Explorar permiten buscar entre diez referencias editoriales. Tendencias requiere datos en vivo. No se descargan los videos. Las fotos proceden de https://images.unsplash.com/photo-ID con los identificadores de fotos.txt sin la extensión .jpg, bajo https://unsplash.com/license.

## Pruebas

Con producción iniciada sin clave, ejecuta `npm test` en otra terminal. Requiere Chromium local. CHROME permite cambiar /usr/bin/chromium y BASE_URL permite cambiar el servidor. Usa únicamente un servidor local de confianza para esta prueba que ejecuta Chromium sin sandbox. El transporte de Google se aísla en las pruebas unitarias. La prueba de navegador bloquea el script de YouTube deliberadamente para verificar el error. No certifica streaming.

## Vercel

Importa el proyecto en Vercel, selecciona como raíz la carpeta que contiene package.json, preset Next.js y Node 24. Mantén la salida automática. Define YOUTUBE_API_KEY y API_BUDGET en las variables de entorno del servidor para cada entorno y despliega de nuevo al cambiarlas. Verifica el dominio HTTPS, /api/videos?status=1, el diagnóstico y la prueba manual anterior. Para instalar usa la opción de instalación del navegador o Añadir a pantalla de inicio en Safari.

Antes de una apertura pública revisa cuotas, políticas de YouTube, tratamiento de datos, permisos de inserción y límites distribuidos descritos en TECNICA.md.
