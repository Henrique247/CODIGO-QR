import { APP_SECRET_KEY } from '../constants';

// Helper to encode string to Uint8Array
const textEncoder = new TextEncoder();

/**
 * Imports the secret key for use with HMAC-SHA256
 */
async function importKey(secret: string): Promise<CryptoKey> {
  return window.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Generates an HMAC-SHA256 signature for the given data object
 */
export async function generateSignature(data: any): Promise<string> {
  const key = await importKey(APP_SECRET_KEY);
  const dataString = JSON.stringify(data);
  
  const signatureBuffer = await window.crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(dataString)
  );

  // Convert ArrayBuffer to Hex String
  return Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Verifies if the provided signature matches the data
 */
export async function verifySignature(data: any, signature: string): Promise<boolean> {
  const recalculatedSig = await generateSignature(data);
  return recalculatedSig === signature;
}

/**
 * Encodes data and signature into a URL-safe Base64 string for QR codes
 */
export function encodeToken(data: any, signature: string): string {
  const payload = JSON.stringify({ d: data, s: signature });
  // Encode to Base64 with UTF-8 support
  const base64 = btoa(unescape(encodeURIComponent(payload)));
  // Make URL safe: + -> -, / -> _, remove =
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes the token back into data and signature
 */
export function decodeToken(token: string): { data: any, signature: string } | null {
  try {
    // Restore Base64: - -> +, _ -> /
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    // Pad with = to make length multiple of 4
    while (base64.length % 4) {
      base64 += '=';
    }
    
    // Decode Base64 with UTF-8 support
    const jsonString = decodeURIComponent(escape(atob(base64)));
    const parsed = JSON.parse(jsonString);
    if (parsed.d && parsed.s) {
      return { data: parsed.d, signature: parsed.s };
    }
    return null;
  } catch (e) {
    // Suppress console error for expected validation failures (invalid input)
    // console.error("Failed to decode token", e);
    return null;
  }
}