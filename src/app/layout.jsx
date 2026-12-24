import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import AksiMudahProvider from "../context/AksiMudahProvider";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://aksimudah.vercel.app"),
  title: "AksiMudah - Donasi & Aksi Komunitas",
  description:
    "Donasi uang, barang, keahlian, atau tenaga untuk kampanye komunitas dengan bukti penyaluran yang jelas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-base text-carbon antialiased">
        <AksiMudahProvider>{children}</AksiMudahProvider>
      </body>
    </html>
  );
}
