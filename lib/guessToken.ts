import type { GuessSource, Mode, Step } from "@/lib/types";
import { hmacBase64url, hmacBytes, randomBytes, safeEqual } from "@/lib/webCrypto";

/** Tahmin jetonu bu süre içinde geri bildirimde kullanılabilir. */
export const GUESS_TOKEN_TTL_MS = 60 * 60 * 1000;

export type GuessClaim = { mode: Mode; steps: Step[]; answer: string; source: GuessSource };

/**
 * Sunucunun ürettiği tahmini imzalar. Geri bildirim yalnız bu jetonla kabul edilir;
 * istemci uydurma bir adı "doğru" diye kaydedemez.
 * Sır yoksa (yerel deneme, tarayıcı sürümü) süreç başına rastgele anahtar kullanılır.
 */
export function createGuessSigner(secret?: string) {
  // IP tuzu ile aynı sırdan ayrı bir anahtar türetilir (alan ayrımı).
  const key: Promise<Uint8Array> = secret
    ? hmacBytes(secret, "tahmin-jetonu/v1")
    : Promise.resolve(randomBytes(32));

  const mac = async (claim: GuessClaim, issuedAt: number) =>
    hmacBase64url(
      await key,
      JSON.stringify([
        issuedAt,
        claim.mode,
        claim.steps.map((s) => [s.q, s.a]),
        claim.answer,
        claim.source,
      ]),
    );

  return {
    async sign(claim: GuessClaim, now: Date): Promise<string> {
      const issuedAt = now.getTime();
      return `${issuedAt}.${await mac(claim, issuedAt)}`;
    },

    async verify(claim: GuessClaim, token: string, now: Date): Promise<boolean> {
      const [rawIssuedAt, given] = token.split(".");
      const issuedAt = Number(rawIssuedAt);
      if (!Number.isSafeInteger(issuedAt) || !given) return false;
      const age = now.getTime() - issuedAt;
      if (age < 0 || age > GUESS_TOKEN_TTL_MS) return false;
      return safeEqual(given, await mac(claim, issuedAt));
    },
  };
}
