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
    const timer = setTimeout(
      () =>
        fail(
          "El reproductor no respondió. Comprueba la red y los permisos de YouTube.",
        ),
      15000,
    );
    if (!window.YT?.Player && !document.querySelector("#yt")) {
      const script = document.createElement("script");
      script.id = "yt";
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        script.remove();
        clearTimeout(timer);
        fail(
          "No se pudo cargar YouTube. Posible bloqueo de red o del navegador.",
        );
      };
      document.head.append(script);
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
      clearInterval(interval);
      clearTimeout(timer);
      player?.destroy();
    };
  }, [id, retry, speed]);
  return (
    <>
      <div className="player" ref={box} />
      {error && (
        <p role="alert">
          {error}{" "}
          <button
            onClick={() => {
              set("");
              again(retry + 1);
            }}
          >
            Reintentar
          </button>
        </p>
      )}
    </>
  );
}
