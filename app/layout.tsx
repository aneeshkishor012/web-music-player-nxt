import "./globals.css";
import AnimatedBackground from "./components/AnimatedBackground";
import { PlayerProvider } from "./context/PlayerContext";

export const metadata = {
  title: "Web Music Player",
  description: "Next.js + MongoDB Music Player",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PlayerProvider>
          <AnimatedBackground />
          {children}
        </PlayerProvider>
      </body>
    </html>
  );
}
