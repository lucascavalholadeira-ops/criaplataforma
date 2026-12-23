import "server-only";
import { Redis } from "@upstash/redis";

/** Aceita as variáveis da integração Upstash da Vercel (KV_*) ou as do Upstash direto (UPSTASH_*). */
export function conectar() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}
