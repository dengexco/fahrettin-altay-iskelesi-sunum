import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "latin-ext", "greek"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext", "greek"] });
const jbmono = JetBrains_Mono({ variable: "--font-jbmono", subsets: ["latin", "latin-ext", "greek"] });

export const metadata: Metadata = {
  title: "Fahrettin Altay İskelesi · Kuyruk Analizi",
  description: "dengex.com.tr dijital tasarım stüdyosu: çözümler, süreç ve platform mimarisi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${manrope.variable} ${inter.variable} ${jbmono.variable} h-full`}>
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
