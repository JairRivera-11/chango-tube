import { useEffect, useRef, useState } from "react";
declare global {
  interface Window {
    YT: any;
  }
}
export default function Player({
  id,
  speed,
  played,
  end,
  status,
}: {
  id: string;
  speed: number;
  played: () => void;
  end: () => void;
  status: (s: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef({ played, end, status });
  cb.current = { played, end, status };
  const [error, set] = useState("");
  const [retry, again] = useState(0);
  useEffect(() => {
    let player: any,
      active = true;
    const host = box.current!;
    host.replaceChildren(document.createElement("div"));
    function fail(msg: string) {
      if (active) {
        set(msg);
        cb.current.status(msg);
      }
    }
    let script = document.querySelector<HTMLScriptElement>("#yt");
    function scriptFailed() {
      clearInterval(interval);
      clearTimeout(timer);
      script?.remove();
      fail(
        "No se pudo cargar YouTube. Abre el video en YouTube para comprobar la conexión. Si aparece un aviso de certificado, prueba otra red o consulta al administrador.",
      );
    }
    const timer = setTimeout(() => {
      if (!player) {
        scriptFailed();
        return;
      }
      fail(
        "YouTube no respondió. Comprueba si puedes abrir el video directamente.",
      );
    }, 15000);
    if (!window.YT?.Player) {
      // A second mount can reuse a script that is still loading.
      const pending = script ?? document.createElement("script");
      pending.addEventListener("error", scriptFailed);
      if (!script) {
        script = pending;
        script.id = "yt";
        script.src = "https://www.youtube.com/iframe_api";
        document.head.append(script);
      }
    }
    const interval = setInterval(() => {
      if (!window.YT?.Player) return;
      clearInterval(interval);
      player = new window.YT.Player(host.firstChild, {
        videoId: id,
        playerVars: { playsinline: 1, autoplay: 1, origin: location.origin },
        events: {
          onReady() {
            clearTimeout(timer);
            if (active) {
              set("");
              cb.current.status("Reproductor conectado");
              player.setPlaybackRate(speed);
            }
          },
          onError({ data }: { data: number }) {
            clearTimeout(timer);
            fail(
              (
                {
                  2: "Identificador inválido",
                  5: "Error de video HTML5",
                  100: "Video privado o eliminado",
                  101: "Inserción desactivada",
                  150: "Inserción desactivada",
                  153: "Origen no identificado",
                } as Record<number, string>
              )[data] || "Video no disponible",
            );
          },
          onStateChange({ data }: { data: number }) {
            if (active && data === 1) cb.current.played();
            if (active && data === 0) cb.current.end();
          },
        },
      });
    }, 150);
    return () => {
      active = false;
      script?.removeEventListener("error", scriptFailed);
      clearInterval(interval);
      clearTimeout(timer);
      player?.destroy();
    };
  }, [id, retry, speed]);
  return (
    <>
      <div className="player" ref={box} />
      {error && (
        <div role="alert">
          <p>{error}</p>
          <div className="buttons">
            <a
              className="primary"
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(id)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir en YouTube
            </a>
            <button
              onClick={() => {
                set("");
                again(retry + 1);
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
