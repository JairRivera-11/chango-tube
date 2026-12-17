export type Video = {
  id: string;
  title: string;
  channel: string;
  image: string;
  duration: number;
  category: string;
  date?: string;
  views?: string;
  channelId?: string;
};
export type Result = { videos: Video[]; next?: string; prev?: string };
export interface VideoProvider {
  search(params: URLSearchParams): Promise<Result>;
}
export const catalog: Video[] = (
  [
    [
      "uD4izuDMUQA",
      "Viaje al fin del tiempo",
      "melodysheep",
      151968,
      1796,
      "Ciencia",
    ],
    ["_ovdm2yX4MA", "Levels (Official Video)", "Avicii", 147022, 199, "Música"],
    [
      "sNhhvQGsMEc",
      "The Fermi Paradox — Where Are All The Aliens?",
      "Kurzgesagt – In a Nutshell",
      145118,
      377,
      "Ciencia",
    ],
    [
      "4NRXx6U8ABQ",
      "Blinding Lights (Official Video)",
      "The Weeknd",
      151960,
      263,
      "Viajes",
    ],
    [
      "Rk6_hdRtJOE",
      "The Mountain",
      "TSO Photography",
      150690,
      197,
      "Naturaleza",
    ],
    [
      "2Vv-BfVoq4g",
      "Perfect (Official Music Video)",
      "Ed Sheeran",
      151137,
      280,
      "Música",
    ],
    [
      "rfscVS0vtbw",
      "Learn Python – Full Course for Beginners",
      "freeCodeCamp.org",
      151877,
      16352,
      "Tecnología",
    ],
    ["EngW7tLk6R8", "Our Planet | Forests", "Netflix", 147344, 0, "Naturaleza"],
    [
      "r9PeYPHdpNo",
      "Our Planet | High Seas",
      "Netflix",
      151883,
      0,
      "Naturaleza",
    ],
    [
      "LXb3EKWsInQ",
      "COSTA RICA IN 4K 60fps HDR",
      "Jacob + Katie Schwarz",
      147077,
      0,
      "Viajes",
    ],
  ] as [string, string, string, number, number, string][]
).map(([id, title, channel, img, duration, category]) => ({
  id,
  title,
  channel,
  image: "/" + img + ".webp",
  duration,
  category,
}));
export const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function matches(v: Video, q: string) {
  return norm(
    [
      v.title,
      v.channel,
      v.category,
      v.id,
      v.id === catalog[0].id
        ? "Timelapse of the Future A Journey to the End of Time"
        : "",
    ].join(" "),
  ).includes(norm(q));
}
export function clock(t: number) {
  return [Math.floor(t / 3600) || null, Math.floor(t / 60) % 60, t % 60]
    .filter((x) => x !== null)
    .map((x, i) => String(x).padStart(i ? 2 : 1, "0"))
    .join(":");
}
