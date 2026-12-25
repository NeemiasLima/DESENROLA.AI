import type { Metadata, Viewport } from "next";
import { Anton, Barlow_Condensed, Inter, Montserrat } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--fonte-anton" });
const barlow = Barlow_Condensed({ weight: ["600", "700"], subsets: ["latin"], variable: "--fonte-barlow" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--fonte-montserrat" });
const inter = Inter({ subsets: ["latin"], variable: "--fonte-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.nome} | ${site.slogan}`, template: `%s | ${site.nome}` },
  description: site.descricao,
  applicationName: site.nome,
  creator: "Agência Publikkar",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.nome,
    title: `${site.nome} | ${site.slogan}`,
    description: site.descricao,
    images: [{ url: "/imagens/marca/compartilhar.jpg", width: 1200, height: 630, alt: "Equipe da Pulso Sports" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#080808", colorScheme: "dark" };

/** Mostra a abertura uma vez por sessão, sem esperar o JavaScript da página. */
const controleDaAbertura = `try{var s=sessionStorage;if(s.getItem("pulso-abertura"))document.documentElement.dataset.abertura="fora";s.setItem("pulso-abertura","1")}catch(e){}`;

export default function LayoutRaiz({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${anton.variable} ${barlow.variable} ${montserrat.variable} ${inter.variable} antialiased`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: controleDaAbertura }} />
        <noscript>
          <style>{`.revelar{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
