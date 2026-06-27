import type { Metadata, Viewport } from "next";
import { Geist, Silkscreen } from "next/font/google";
import "./globals.css";
import { STORAGE_KEY } from "@/store/storage";
import { AppFrame } from "@/components/shell/AppFrame";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Pixel display font for headings + big numbers
const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sticks — cigarette tracker",
  description:
    "A retro-pixel cigarette tracker. Count your sticks, watch the ashtray fill, and see what they cost. All data stays on your device.",
  applicationName: "Sticks",
  appleWebApp: { capable: true, title: "Sticks", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#16141a" },
  ],
};

/**
 * Runs before paint to apply the saved theme from the persisted store,
 * avoiding a flash of the wrong theme. Reads the same localStorage key the
 * Zustand `persist` middleware writes to.
 */
const themeInit = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)});if(raw){var t=JSON.parse(raw);var theme=t&&t.state&&t.state.settings&&t.state.settings.theme;if(theme==='crt'){document.documentElement.setAttribute('data-theme','crt');}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="paper"
      className={`${geistSans.variable} ${silkscreen.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
