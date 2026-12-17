"use client";
import { useState, useEffect } from "react";
import {
  House,
  Compass,
  Flame,
  History,
  Heart,
  Clock3,
  ListMusic,
  Settings,
  Menu,
  Search,
  Share2,
  Play,
  Plus,
  ChevronLeft,
  ChevronRight,
  EllipsisVertical,
  ListVideo,
  X,
  Check,
  Sparkles,
  Sun,
  Moon,
  Radio,
  Clapperboard,
  Music2,
  Leaf,
  Cpu,
  Orbit,
  Plane,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Video, catalog, matches, clock } from "../lib/catalog";
import Player from "./Player";
const nav = [
  "Inicio",
  "Explorar",
  "Tendencias",
  "Suscripciones",
  "Historial",
  "Favoritos",
  "Ver más tarde",
  "Listas",
  "Cola",
  "Configuración",
];
const icons = [
  House,
  Compass,
  Flame,
  Radio,
  History,
  Heart,
  Clock3,
  ListMusic,
  ListVideo,
  Settings,
];
const cats = [
  "Todo",
  "Música",
  "Ciencia",
  "Viajes",
  "Naturaleza",
  "Tecnología",
];
const initial = {
  light: false,
  speed: 1,
  auto: true,
  record: true,
  lists: { "4": [], "5": [], "6": [], "8": [] } as Record<string, Video[]>,
  subs: [] as string[],
};
function ShareVideo({ video }: { video: Video }) {
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);
  const url = "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id);

  async function share() {
    setFeedback(null);
    if (navigator.share) {
      try {
        await navigator.share({ title: video.title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("copied");
    } catch {
      setFeedback("manual");
    }
  }

  return (
    <>
      <button onClick={share}>
        <Share2 />
        Compartir
      </button>
      <span role="status" hidden={!feedback}>
        {feedback === "copied" && "Enlace copiado"}
        {feedback === "manual" && (
          <label>
            Copia el enlace del video{" "}
            <input
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        )}
      </span>
    </>
  );
}

export default function Page() {
  const [db, D] = useState(initial),
    [ready, R] = useState(false),
    [view, V] = useState(0),
    [input, I] = useState(""),
    [q, Q] = useState(""),
    [cat, C] = useState(0),
    [slide, S] = useState(0),
    [menu, M] = useState(false),
    [selected, A] = useState<Video>(),
    [video, W] = useState<Video>(),
    [list, L] = useState(""),
    [page, P] = useState(""),
    [order, O] = useState("relevance"),
    [duration, U] = useState("any"),
    [filter, F] = useState(false),
    [result, B] = useState<{ videos: Video[]; prev?: string; next?: string }>(),
    [busy, H] = useState(false),
    [error, E] = useState(""),
    [used, G] = useState(0),
    [player, T] = useState("Sin comprobar"),
    [storage, Z] = useState(""),
    [configured, K] = useState(false);
  useEffect(() => {
    try {
      const local = localStorage.getItem("ct1");
      if (local) D(JSON.parse(local));
    } catch {
      Z("No se pudo leer la biblioteca");
    }
    R(true);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("ct1", JSON.stringify(db));
      } catch {
        Z("No se pudo guardar. Revisa el espacio del navegador.");
      }
  }, [db, ready]);
  const [channel, channelSet] = useState("");
  const query = q || (cat ? cats[cat] : "");
  useEffect(() => {
    if (view > 2 && view !== 9) return;
    const controller = new AbortController();
    H(true);
    B(undefined);
    E("");
    fetch(
      "/api/videos?" +
        new URLSearchParams({
          q: query,
          channel,
          page,
          order: query ? order : "",
          duration: query ? duration : "",
        }),
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((data) => {
        if (controller.signal.aborted) return;
        G(data.used);
        K(!data.error?.includes("Falta configurar"));
        if (data.error) E(data.error);
        else B(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) E("Sin conexión al servidor");
      })
      .finally(() => {
        if (!controller.signal.aborted) H(false);
      });
    return () => controller.abort();
  }, [view, query, page, order, duration, channel]);
  function go(n: number, s = "", id = "") {
    channelSet(id);
    V(n);
    I(s);
    Q(s);
    C(0);
    M(false);
    W(undefined);
    A(undefined);
    L("");
    P("");
    O("relevance");
    U("any");
    F(false);
    window.scrollTo(0, 0);
  }
  const lists = db.lists,
    names = Object.keys(lists).filter((k) => k.startsWith("@"));
  function has(k: string, v: Video) {
    return lists[k]?.some((x) => x.id === v.id);
  }
  function toggle(k: string, v: Video) {
    const items = lists[k] || [];
    D({
      ...db,
      lists: {
        ...lists,
        [k]: has(k, v)
          ? items.filter((x) => x.id !== v.id)
          : k === "8"
            ? [...items, v]
            : [v, ...items],
      },
    });
  }
  function create(v?: Video) {
    const name = prompt("Nombre de la lista")?.trim().slice(0, 50);
    if (!name) return;
    const k = "@" + name;
    if (lists[k]) return alert("La lista ya existe");
    D({ ...db, lists: { ...lists, [k]: v ? [v] : [] } });
    A(undefined);
    if (view === 7) L(k);
  }
  function watch(v: Video) {
    W(v);
    A(undefined);
    T("Conectando…");
    M(false);
    window.scrollTo(0, 0);
  }
  const local = catalog.filter(
    (v) =>
      matches(v, query) &&
      (duration === "any" ||
        (v.duration &&
          (duration === "short"
            ? v.duration < 240
            : duration === "medium"
              ? v.duration >= 240 && v.duration <= 1200
              : v.duration > 1200))),
  );
  const feed = result?.videos || local;
  const pool = [
    ...new Map(
      [...catalog, ...feed, ...Object.values(lists).flat()].map((v) => [
        v.id,
        v,
      ]),
    ).values(),
  ];
  const recommendations = pool.filter(
    (v) =>
      !has("4", v) &&
      lists[4].some(
        (x) => x.category === v.category || x.channel === v.channel,
      ),
  );
  const items =
    view < 3
      ? feed
      : view === 3
        ? pool.filter((v) => db.subs.includes(v.channel))
        : lists[list || String(view)] || [];
  const hero = [catalog[0], catalog[4], catalog[1]][slide];
  const home = view === 0 && !query && !page;
  function grid(videos: Video[]) {
    return videos.length ? (
      <div className="grid">
        {videos.map((v) => (
          <article key={v.id}>
            <button
              className="thumb"
              onClick={() => watch(v)}
              aria-label={"Reproducir " + v.title}
            >
              <img loading="lazy" src={v.image} alt="" />
              {!!v.duration && <b>{clock(v.duration)}</b>}
              <Play fill="white" />
            </button>
            <div className="info">
              <button onClick={() => watch(v)}>{v.title}</button>
              <button
                aria-label={"Opciones de " + v.title}
                onClick={() => A(v)}
              >
                <EllipsisVertical size={18} />
              </button>
            </div>
            <button
              className="meta"
              onClick={() => go(1, v.channel, v.channelId)}
            >
              {v.channel}
            </button>
            <small>
              {[
                v.views &&
                  new Intl.NumberFormat("es-MX", {
                    notation: "compact",
                  }).format(+v.views) + " vistas",
                v.date && new Date(v.date).toLocaleDateString("es-MX"),
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
          </article>
        ))}
      </div>
    ) : (
      <p>Sin videos en esta selección.</p>
    );
  }
  function action(k: string, v: Video) {
    const Icon = icons[+k] || ListMusic;
    return (
      <button
        key={k}
        onClick={() => toggle(k, v)}
        className={has(k, v) ? "marked" : ""}
      >
        <Icon />
        {nav[+k] || k.slice(1)}
        {has(k, v) && <Check />}
      </button>
    );
  }
  return (
    <div className={"app " + (db.light ? "light " : "") + (menu ? "open" : "")}>
      <header>
        <button className="hamb" aria-label="Menú" onClick={() => M(!menu)}>
          <Menu />
        </button>
        <button className="brand" onClick={() => go(0)}>
          <img src="/icon.svg" alt="" />
          <span>
            Chango<strong>Tube</strong>
          </span>
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(1, input.trim());
          }}
        >
          <Search />
          <input
            type="search"
            value={input}
            onChange={(e) => I(e.target.value)}
            maxLength={100}
            placeholder="Buscar videos, canales y más..."
            aria-label="Buscar"
          />
          <button aria-label="Enviar búsqueda">
            <Search />
          </button>
        </form>
        <button
          title="Cambiar tema"
          onClick={() => D({ ...db, light: !db.light })}
        >
          {db.light ? <Moon /> : <Sun />}
        </button>
        <button title="Cola" className="queue" onClick={() => go(8)}>
          <ListVideo />
          {!!lists[8].length && lists[8].length}
        </button>
        <button className="avatar" title="Configuración" onClick={() => go(9)}>
          C
        </button>
      </header>
      {menu && <div className="shade" onClick={() => M(false)} />}
      <aside>
        {nav.map((name, i) => {
          const Icon = icons[i];
          return (
            <div key={name}>
              {i === 4 && <label>Mi biblioteca</label>}
              {i === 9 && <hr />}
              <button
                className={view === i && !video ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {name}
              </button>
            </div>
          );
        })}
      </aside>
      <main>
        {storage && <p>{storage}</p>}
        {video ? (
          <>
            <button onClick={() => W(undefined)}>
              <ChevronLeft /> Volver
            </button>
            <Player
              key={video.id}
              id={video.id}
              speed={db.speed}
              status={T}
              played={() => {
                if (db.record)
                  D({
                    ...db,
                    lists: {
                      ...lists,
                      4: [
                        video,
                        ...lists[4].filter((v) => v.id !== video.id),
                      ].slice(0, 100),
                    },
                  });
              }}
              end={() => {
                const rest = lists[8].filter((v) => v.id !== video.id);
                if (has("8", video)) toggle("8", video);
                if (db.auto && rest.length) watch(rest[0]);
              }}
            />
            <h2>{video.title}</h2>
            <div className="buttons">
              <button
                onClick={() =>
                  D({
                    ...db,
                    subs: db.subs.includes(video.channel)
                      ? db.subs.filter((s) => s !== video.channel)
                      : [video.channel, ...db.subs],
                  })
                }
              >
                {db.subs.includes(video.channel) ? "Suscrito" : "Suscribirme"} ·{" "}
                {video.channel}
              </button>
              {action("5", video)}
              <ShareVideo key={video.id} video={video} />
              <button onClick={() => A(video)}>
                <Plus />
                Guardar
              </button>
            </div>
            {!!lists[8].length && (
              <>
                <h2>Cola</h2>
                {grid(lists[8])}
              </>
            )}
            <h2>Relacionados</h2>
            {grid(
              pool.filter(
                (v) =>
                  v.id !== video.id &&
                  (v.category === video.category ||
                    v.channel === video.channel),
              ),
            )}
          </>
        ) : view === 9 ? (
          <section>
            <h2>Configuración</h2>
            {(["light", "auto", "record"] as const).map((k, i) => (
              <label key={k}>
                {
                  ["Tema claro", "Continuar con la cola", "Guardar historial"][
                    i
                  ]
                }
                <input
                  type="checkbox"
                  checked={db[k]}
                  onChange={() => D({ ...db, [k]: !db[k] })}
                />
              </label>
            ))}
            <label>
              Velocidad
              <select
                value={db.speed}
                onChange={(e) => D({ ...db, speed: +e.target.value })}
              >
                {[0.5, 1, 1.25, 1.5, 2].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={() => {
                if (confirm("¿Borrar el historial?"))
                  D({ ...db, lists: { ...lists, 4: [] } });
              }}
            >
              <Trash2 /> Borrar historial
            </button>
            <h2>Diagnóstico</h2>
            <p>
              YouTube Data API · {busy ? "Comprobando…" : error || "Conectada"}
            </p>
            <p>YouTube IFrame · {player}</p>
            <p>Cuota estimada · {used} unidades en esta instancia hoy (UTC)</p>
            <button onClick={() => watch(hero)}>
              <Play />
              Probar reproductor
            </button>
          </section>
        ) : (
          <>
            {home && (
              <div
                className="hero"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg,rgba(9,7,22,.93),rgba(15,9,36,.42) 55%,transparent),linear-gradient(transparent 55%,#08071680),url(" +
                    hero.image +
                    ")",
                }}
              >
                <div className="badge">
                  <Sparkles size={15} /> DESTACADO
                </div>
                <h1>{hero.title}</h1>
                <div className="details">
                  {hero.channel} <i /> {hero.category} <i />{" "}
                  {clock(hero.duration)}
                </div>
                <div className="buttons">
                  <button className="primary" onClick={() => watch(hero)}>
                    <Play fill="white" />
                    Reproducir
                  </button>
                  <button onClick={() => toggle("6", hero)}>
                    {has("6", hero) ? <Check /> : <Plus />}
                    {has("6", hero) ? "Guardado" : "Ver más tarde"}
                  </button>
                </div>
                <div className="dots">
                  {[0, 1, 2].map((i) => (
                    <button
                      aria-label={"Destacado " + (i + 1)}
                      key={i}
                      className={slide === i ? "on" : ""}
                      onClick={() => S(i)}
                    />
                  ))}
                </div>
                <div className="arrows">
                  {[-1, 1].map((n) => (
                    <button
                      aria-label={n < 0 ? "Anterior" : "Siguiente"}
                      key={n}
                      onClick={() => S((slide + 3 + n) % 3)}
                    >
                      {n < 0 ? <ChevronLeft /> : <ChevronRight />}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {view < 2 && !q && (
              <div className="chips">
                {cats.map((name, i) => {
                  const Icon = [Clapperboard, Music2, Orbit, Plane, Leaf, Cpu][
                    i
                  ];
                  return (
                    <button
                      key={i}
                      className={cat === i ? "primary" : ""}
                      onClick={() => {
                        C(i);
                        P("");
                      }}
                    >
                      <Icon />
                      {name}
                    </button>
                  );
                })}
              </div>
            )}
            <h2>
              {home && <Flame />}
              {q
                ? "Resultados para “" + q + "”"
                : home
                  ? result
                    ? "Populares en México"
                    : "Selección destacada"
                  : list.slice(1) ||
                    (!result && view === 2 ? "Tendencias" : nav[view])}
              {query && (
                <button onClick={() => F(!filter)}>
                  <SlidersHorizontal />
                  Filtros
                </button>
              )}
            </h2>
            {filter && query && (
              <div className="buttons">
                <select
                  value={duration}
                  onChange={(e) => {
                    U(e.target.value);
                    P("");
                  }}
                >
                  <option value="any">Duración</option>
                  <option value="short">Menos de 4 min</option>
                  <option value="medium">4 a 20 min</option>
                  <option value="long">Más de 20 min</option>
                </select>
                <select
                  disabled={!configured || !!error}
                  value={order}
                  onChange={(e) => {
                    O(e.target.value);
                    P("");
                  }}
                >
                  <option value="relevance">Relevancia</option>
                  <option value="date">Fecha</option>
                  <option value="viewCount">Vistas</option>
                </select>
              </div>
            )}
            {view === 7 && (
              <div className="buttons">
                <button onClick={() => create()}>
                  <Plus />
                  Crear lista
                </button>
                {names.map((k) => (
                  <button key={k} onClick={() => L(k)}>
                    {k.slice(1)}
                  </button>
                ))}
                {list && (
                  <button
                    onClick={() => {
                      if (confirm("¿Eliminar lista?")) {
                        const copy = { ...lists };
                        delete copy[list];
                        D({ ...db, lists: copy });
                        L("");
                      }
                    }}
                  >
                    <Trash2 />
                    Eliminar
                  </button>
                )}
              </div>
            )}
            {view === 3 && (
              <div className="buttons">
                {db.subs.map((s) => (
                  <button key={s} onClick={() => go(1, s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            {view < 3 && busy ? (
              <div className="grid">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton" />
                ))}
              </div>
            ) : (
              <>
                {view < 3 && error && (query || view === 2) && (
                  <p>
                    {error}.{" "}
                    {view === 2
                      ? "Tendencias en vivo no disponibles."
                      : "Búsqueda en el catálogo local."}
                  </p>
                )}
                {!(view === 2 && error) &&
                  grid(home && !result ? [...items.slice(1), items[0]] : items)}
                {view < 3 && (
                  <div className="buttons">
                    {result?.prev && (
                      <button
                        onClick={() => {
                          P(result.prev!);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Anterior
                      </button>
                    )}
                    {result?.next && (
                      <button
                        onClick={() => {
                          P(result.next!);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Siguiente
                      </button>
                    )}
                  </div>
                )}
                {home && !!lists[4].length && (
                  <>
                    <h2>Vistos recientemente</h2>
                    {grid(lists[4].slice(0, 4))}
                    {!!recommendations.length && (
                      <>
                        <h2>Para ti</h2>
                        {grid(recommendations)}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
        <footer>
          YouTube · {view < 3 && !result ? "Catálogo local · " : ""}Portadas
          editoriales ilustrativas{" "}
          <button onClick={() => go(9)}>Diagnóstico</button>
        </footer>
      </main>
      {selected && (
        <div className="modal" onClick={() => A(undefined)}>
          <section role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>
              Guardar en
              <button aria-label="Cerrar" onClick={() => A(undefined)}>
                <X />
              </button>
            </h2>
            {["5", "6", "8", ...names].map((k) => action(k, selected))}
            {view === 4 && has("4", selected) && (
              <button
                onClick={() => {
                  toggle("4", selected);
                  A(undefined);
                }}
              >
                Eliminar del historial
              </button>
            )}
            <button onClick={() => create(selected)}>
              <Plus />
              Nueva lista
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
