# Arquitectura y reporte

## Flujo

- app/page.tsx gestiona la navegación, biblioteca y consultas. React escapa texto. Los filtros usan valores controlados. Las consultas anteriores se cancelan al cambiar de selección.
- lib/catalog.ts contiene el contrato VideoProvider, normalización, formatos y selección editorial. lib/youtube.ts implementa búsqueda, populares de México, detalles y estadísticas. GET /api/videos admite q, channel, duration, order y page. Sin q usa mostPopular. La clave viaja en una cabecera del servidor a un destino fijo.
- app/api/videos/route.ts valida entradas, rechaza solicitudes cross-site identificadas y limita a 40 por minuto por x-real-ip o un grupo local. Requiere proxy de confianza que sobrescriba esa cabecera. Comparte promesas en curso y conserva hasta 200 consultas durante diez minutos. Elimina fallos. Registra código, clase de error y consumo sin claves ni consultas.
- API_BUDGET usa un cálculo conservador interno de 100 por búsqueda más 1 por detalles, reiniciado a medianoche UTC. Comprueba la cuota efectiva en Google Cloud. La memoria por proceso se pierde al reiniciar y no se comparte entre réplicas. Para producción con tráfico usa Redis compartido con contadores atómicos y límites en el perímetro de Vercel.
- app/Player.tsx integra IFrame Player API. Diferencia errores del video, inserción, identificación, carga del script y espera. El navegador no revela con certeza la causa de un bloqueo externo. En el backend se clasifican DNS, timeout, conexión, denegación y cuota. La reproducción iniciada alimenta historial y recomendaciones. Las suscripciones filtran canales conocidos por nombre, sin sincronización con cuentas.
- Para PeerTube implementa VideoProvider contra una instancia autorizada fija, normaliza los resultados y conecta el adaptador en la ruta. Extiende el componente Player con el SDK autorizado y usa identificadores con prefijo por proveedor en la biblioteca. No hay integración PeerTube activa.
- La biblioteca usa localStorage ct1 por navegador y origen. Historial de hasta 100 videos, favoritos, listas, cola, canales y preferencias. Al borrar datos del sitio se pierde. Para sincronización añade autenticación, Prisma y PostgreSQL administrado como Neon, con aislamiento por usuario. El disco efímero de Vercel impide usar SQLite local como almacén duradero.
- El manifiesto y public/sw.js permiten instalación y caché de portadas locales. La aplicación necesita conexión para cargar desde el servidor y reproducir. Las imágenes editoriales están en WebP. Las miniaturas de la API usan la resolución media con carga diferida.

## Verificación en Cloud

Compilación Next de producción y TypeScript estricto correctos. Pruebas de contrato aisladas para búsqueda, detalles, paginación y cuota correctas. Chromium en 1440 × 900 y 390 × 844 verificó búsqueda local, validación, guardado, listas, favoritos tras recargar, menú móvil, tema y ausencia de historial tras bloqueo. No se encontró el nombre de la variable secreta en los archivos estáticos compilados.

Tras configurar la clave en el servidor, GET /api/videos?q=NASA respondió HTTP 200 con 12 resultados reales. Chromium mostró los 12 videos. La clave estuvo ausente de los archivos estáticos y de las respuestas de búsqueda y diagnóstico. En este entorno se inició Next con NODE_USE_ENV_PROXY=1 para usar el proxy configurado.

El navegador no pudo cargar el script del reproductor. Quedan pendientes la reproducción y el historial positivo en una red autorizada, la validación de las referencias editoriales, la instalación en dispositivos físicos y el despliegue en Vercel.
