// Client-side crypto utilities using Web Crypto API
// Exports: deriveKeyFromPassword, encryptJSON, decryptToJSON, genSalt

export async function genSalt(): Promise<Uint8Array> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return salt;
}

export async function deriveKeyFromPassword(password: string, salt: BufferSource) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  // Ensure salt is a BufferSource acceptable to Web Crypto
  const saltBuffer = salt as BufferSource;

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: 200_000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );

  return key;
}

export async function encryptJSON(key: CryptoKey, data: Record<string, unknown>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  return {
    iv: Array.from(iv),
    ciphertext: Array.from(new Uint8Array(ciphertext)),
  };
}

export async function decryptToJSON(key: CryptoKey, ivArray: number[], cipherArray: number[]) {
  const iv = new Uint8Array(ivArray);
  const ciphertext = new Uint8Array(cipherArray);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
  const dec = new TextDecoder();
  return JSON.parse(dec.decode(decrypted));
}
