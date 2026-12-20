import { Instrument_Sans, Alata, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-instrument-sans",
});

const alata = Alata({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-alata",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-source-code-pro",
});

export const metadata = {
  title: "AksiMudah — Platform Aksi Sosial Pemuda Indonesia",
  description:
    "Platform kepemimpinan pemuda & aksi sosial terverifikasi. Donasi uang via Midtrans, barang, keahlian, dan tenaga.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${alata.variable} ${sourceCodePro.variable}`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
