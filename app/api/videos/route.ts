import { youtube as provider, key, usage } from "../../../lib/youtube";
import type { Result } from "../../../lib/catalog";
const cache = new Map<string, { until: number; value: Promise<Result> }>();
const limits = new Map<string, number>();
let minute = 0;
export async function GET(r: Request) {
  const p = new URL(r.url).searchParams;
  const now = Date.now();
  if (Math.floor(now / 60000) !== minute) {
    limits.clear();
    minute = Math.floor(now / 60000);
  }
  const ip = r.headers.get("x-real-ip") || "local";
  const fail = (error: string, status: number) =>
    Response.json({ error, used: usage() }, { status });
  limits.set(ip, (limits.get(ip) || 0) + 1);
  if (limits.get(ip)! > 40 || r.headers.get("sec-fetch-site") === "cross-site")
    return fail("Solicitud restringida", 429);
  if (!/^(UC[\w-]{22})?$/.test(p.get("channel") || ""))
    return fail("Canal inválido", 400);
  if (p.has("status"))
    return Response.json({ configured: !!key, used: usage() });
  if (
    !/^[^\x00-\x1f<>]{0,100}$/.test(p.get("q") || "") ||
    !/^[\w=-]{0,200}$/.test(p.get("page") || "") ||
    !["", "date", "relevance", "viewCount"].includes(p.get("order") || "") ||
    !["", "short", "medium", "long", "any"].includes(p.get("duration") || "")
  )
    return fail("Consulta inválida", 400);
  if (!key) return fail("Falta configurar la clave de YouTube", 503);
  const id = JSON.stringify(
    ["q", "order", "duration", "page", "channel"].map((k) => p.get(k) || ""),
  );
  let item = cache.get(id);
  if (!item || item.until < now) {
    if (cache.size >= 200) cache.delete(cache.keys().next().value!);
    item = { until: now + 600000, value: provider.search(p) };
    cache.set(id, item);
  }
  try {
    return Response.json({ ...(await item.value), used: usage() });
  } catch (e: any) {
    cache.delete(id);
    const code = e.cause?.code;
    const error = ["ENOTFOUND", "EAI_AGAIN"].includes(code)
      ? "Error DNS"
      : e.name === "TimeoutError"
        ? "Tiempo agotado"
        : /^(Acceso|Clave|Presupuesto|Proveedor|Cuota)/.test(e.message)
          ? e.message
          : "Fallo de conexión";
    console.error(JSON.stringify({ error, code, used: usage() }));
    return fail(error, 502);
  }
}
