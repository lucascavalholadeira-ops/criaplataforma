import "server-only";
import { conectar } from "./banco";

export type Lead = {
  id: string;
  data: string;
  nome: string;
  whatsapp: string;
  material: string;
  materialTitulo: string;
  respostas: Record<string, string>;
};

const CHAVE = "cria:leads";

export const bancoConfigurado = () => conectar() !== null;

export async function salvarLead(lead: Omit<Lead, "id" | "data">) {
  const redis = conectar();
  if (!redis) throw new Error("Banco de dados não configurado");
  const completo: Lead = { id: crypto.randomUUID(), data: new Date().toISOString(), ...lead };
  await redis.lpush(CHAVE, JSON.stringify(completo));
  return completo;
}

export async function listarLeads(): Promise<Lead[]> {
  const redis = conectar();
  if (!redis) return [];
  const itens = await redis.lrange<Lead | string>(CHAVE, 0, -1);
  return itens.map((i) => (typeof i === "string" ? (JSON.parse(i) as Lead) : i));
}
