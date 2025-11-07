import "./globals.css";
import AnimatedBackground from "./components/AnimatedBackground";

export const metadata = {
  title: "Web Music Player",
  description: "Next.js + MongoDB Music Player",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
