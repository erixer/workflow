import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
export const metadata = {
  title: "FlowSpace • Ruang kerja tim",
  description: "Board, chat, dan kalender proyek tim.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
