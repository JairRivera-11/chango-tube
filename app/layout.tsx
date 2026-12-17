import "./style.css";
export const metadata = {
  title: "ChangoTube",
  description: "Explora y guarda videos de YouTube",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
