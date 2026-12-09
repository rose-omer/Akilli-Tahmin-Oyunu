// Web Crypto: Node 22+ ve tarayıcıda aynı çalışır (oyun GitHub Pages'te de koşar).

const encoder = new TextEncoder();
const bytes = (data: string | Uint8Array) =>
  typeof data === "string" ? encoder.encode(data) : data;

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function base64url(buffer: ArrayBuffer): string {
  let text = "";
  for (const b of new Uint8Array(buffer)) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sha256Hex(text: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", bytes(text) as BufferSource));
}

async function hmac(key: string | Uint8Array, text: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    bytes(key) as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return crypto.subtle.sign("HMAC", cryptoKey, bytes(text) as BufferSource);
}

export async function hmacBytes(key: string | Uint8Array, text: string): Promise<Uint8Array> {
  return new Uint8Array(await hmac(key, text));
}

export async function hmacBase64url(key: string | Uint8Array, text: string): Promise<string> {
  return base64url(await hmac(key, text));
}

export function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

/** Sabit süreli karşılaştırma: ilk farklı karakterde erken dönmez. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
