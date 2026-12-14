import type { Metadata } from "next";
import { Fredoka, Geist_Mono, Nunito } from "next/font/google";
import "./globals.css";

// Fredoka: bubbly cartoon headings. Nunito: rounded, very readable body text for young readers.
const display = Fredoka({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600", "700"] });
const sans = Nunito({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Scholaris — School Management System",
  description: "Manage students, teachers, attendance, results, fees and timetables.",
};

// Runs before paint so the dark/light theme is applied without a flash.
const themeBootstrap = `
(function() {
  try {
    var stored = localStorage.getItem("scholaris.theme");
    var prefers = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored ? stored === "dark" : prefers;
    if (isDark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  );
}
