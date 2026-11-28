// Shared WebCrypto helpers (browser and Node 20+).
// The key is derived from the personal code and the giver's name,
// so one code cannot unlock another person's payload.

const ITERATIONS = 210000;

export function normalizeCode(raw) {
  const cleaned = String(raw ?? "")
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  const match = cleaned.match(/^([A-Z]{3,6})([0-9]{2})$/);
  if (match) return `${match[1]}-${match[2]}`;
  return String(raw ?? "").normalize("NFKC").trim().toUpperCase();
}

function bytesToB64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = "";
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(code, giverName, salt) {
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey(
    "raw",
    enc.encode(normalizeCode(code)),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const nameBytes = enc.encode(giverName);
  const mixed = new Uint8Array(salt.length + nameBytes.length);
  mixed.set(salt);
  mixed.set(nameBytes, salt.length);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: mixed, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptKid(code, giverName, kid) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(code, giverName, salt);
  const ciphertext = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: new TextEncoder().encode(giverName),
    },
    key,
    new TextEncoder().encode(kid)
  );
  return {
    salt: bytesToB64(salt),
    iv: bytesToB64(iv),
    ciphertext: bytesToB64(ciphertext),
  };
}

export async function decryptKid(code, giverName, payload) {
  const key = await deriveKey(code, giverName, b64ToBytes(payload.salt));
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: b64ToBytes(payload.iv),
      additionalData: new TextEncoder().encode(giverName),
    },
    key,
    b64ToBytes(payload.ciphertext)
  );
  return new TextDecoder().decode(plain);
}
