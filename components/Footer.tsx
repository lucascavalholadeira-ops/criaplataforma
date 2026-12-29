import Link from "next/link";
import { instagramUrl, linkWhatsapp, site } from "@/lib/site";
import { LogoElunia } from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#04141c] text-white/60">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-5 py-10 text-sm sm:px-6">
        <span className="flex flex-col gap-2"><LogoElunia /><span className="max-w-[340px] text-xs">Página de indicação da Cria. Não é o site oficial da Elunia. O WhatsApp abre a conversa com a equipe da Elunia.</span></span>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 text-claro">
          <li>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Instagram
            </a>
          </li>
          <li>
            <a href={linkWhatsapp()} target="_blank" rel="noopener noreferrer" className="underline">
              WhatsApp
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>
          </li>
          <li>
            <Link href="/privacidade" className="underline">
              Privacidade
            </Link>
          </li>
        </ul>
        <span>© {new Date().getFullYear()} Cria</span>
      </div>
    </footer>
  );
}
