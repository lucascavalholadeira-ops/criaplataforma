export const site = {
  nome: "Cria",
  nomeCompleto: "Cria | Sites e Sistemas",
  /** Endereço público do site (usado em links canônicos, sitemap e imagens de compartilhamento). */
  dominio: process.env.NEXT_PUBLIC_SITE_URL ?? "https://criaplataforma.vercel.app",
  /** Todos os botões de WhatsApp do site usam este número. Para mandar para a Nexxi, troque só esta linha. */
  whatsapp: "5598992518411", // WhatsApp comercial da Nexxi (Elunia), desde 29/12. O do Lucas era 5598988839841.
  whatsappMensagem: "Oi! Vim pelo site da Cria e quero conhecer a Elunia para a minha clínica.",
  instagram: "criadigitals",
  email: "contato@cria.com.br",
  ga4Id: "",
  metaPixelId: "",
  precoPainel: "",
};

export const instagramUrl = `https://instagram.com/${site.instagram}`;

export function linkWhatsapp(mensagem: string = site.whatsappMensagem) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
