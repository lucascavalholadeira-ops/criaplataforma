import type { Metadata, Viewport } from "next";
import { Figtree, Fredoka } from "next/font/google";
import Surge from "@/components/Surge";
import { site } from "@/lib/site";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const descricao =
  "A ClinIA mostra todo dia, para a secretária da sua clínica, quem pediu o valor e esfriou, quem parou no meio e quem precisa confirmar. A mensagem já vem pronta.";

export const metadata: Metadata = {
  metadataBase: new URL(site.dominio),
  title: {
    default: "ClinIA | Nenhum paciente esquecido depois do \"vou pensar\"",
    template: "%s | Cria",
  },
  description: descricao,
  openGraph: {
    siteName: site.nomeCompleto,
    locale: "pt_BR",
    type: "website",
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#F4EDDB",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fredoka.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        {/* Liga as animações de entrada só quando há JavaScript */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        <Surge />
      </body>
    </html>
  );
}
