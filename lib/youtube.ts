import type { VideoProvider } from "./catalog";
let used = 0,
  day = "";
export function usage() {
  const today = new Date().toISOString().slice(0, 10);
  if (day !== today) {
    day = today;
    used = 0;
  }
  return used;
}
export const key = process.env.YOUTUBE_API_KEY;
async function call(path: string, params: Record<string, string>) {
  usage();
  const cost = path === "search" ? 100 : 1;
  if (used + cost > Number(process.env.API_BUDGET || 9000))
    throw Error("Presupuesto agotado");
  used += cost;
  const res = await fetch(
    "https://www.googleapis.com/youtube/v3/" +
      path +
      "?" +
      new URLSearchParams(params),
    {
      headers: { "X-Goog-Api-Key": key! },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    },
  );
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.items) {
    const reason = data?.error?.errors?.[0]?.reason || "";
    throw Error(
      /quota|limit/i.test(reason) || res.status === 429
        ? "Cuota agotada"
        : res.status === 403
          ? "Acceso denegado por API o red"
          : res.status === 400
            ? "Clave o consulta inválida"
            : "Proveedor no disponible",
    );
  }
  return data;
}
export const youtube: VideoProvider = {
  async search(p) {
    const q = p.get("q") || "",
      pageToken = p.get("page") || "",
      maxResults = "12";
    const list = q
      ? await call("search", {
          part: "snippet",
          type: "video",
          videoEmbeddable: "true",
          ...(p.get("channel") ? { channelId: p.get("channel")! } : { q }),
          pageToken,
          maxResults,
          order: p.get("order") || "relevance",
          videoDuration: p.get("duration") || "any",
        })
      : null;
    if (list && !list.items.length) return { videos: [] };
    const data = await call("videos", {
      part: "snippet,statistics,contentDetails,status",
      ...(list
        ? { id: list.items.map((i: any) => i.id.videoId).join(",") }
        : { chart: "mostPopular", regionCode: "MX", pageToken, maxResults }),
    });
    return {
      next: (list || data).nextPageToken,
      prev: (list || data).prevPageToken,
      videos: data.items
        .filter((i: any) => i.status.embeddable)
        .map((i: any) => {
          const s = i.snippet,
            [, h, m, t] =
              i.contentDetails.duration.match(
                /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/,
              ) || [];
          return {
            id: i.id,
            title: s.title,
            channel: s.channelTitle,
            channelId: s.channelId,
            image: (s.thumbnails.medium || s.thumbnails.default).url,
            duration: (+h || 0) * 3600 + (+m || 0) * 60 + (+t || 0),
            date: s.publishedAt,
            views: i.statistics?.viewCount,
            category: s.categoryId,
          };
        }),
    };
  },
};
