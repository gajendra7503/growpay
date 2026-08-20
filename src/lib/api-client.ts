import CryptoJS from "crypto-js";

const API_ENCRYPTION_KEY: string = process.env.NEXT_PUBLIC_HASH_KEY ?? "";

if (!API_ENCRYPTION_KEY) {
  throw new Error("NEXT_PUBLIC_HASH_KEY is not configured");
}
const originalFetch = typeof window !== "undefined" ? window.fetch.bind(window) : null;

function encryptData(value: unknown): string {
  return CryptoJS.AES.encrypt(JSON.stringify(value), API_ENCRYPTION_KEY).toString();
}

function decryptData(value: string): unknown {
  const decrypted = CryptoJS.AES.decrypt(value, API_ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);
  if (!decrypted) throw new Error("Unable to decrypt API response");
  return JSON.parse(decrypted);
}

if (originalFetch) {
  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof Request ? input.url : input.href;
    const isApiRequest = new URL(url, window.location.origin).pathname.startsWith("/api/");
    const method = init?.method || (input instanceof Request ? input.method : "GET");

    let requestInit = init;
    if (isApiRequest && method !== "GET" && method !== "HEAD" && init?.body) {
      const contentType = new Headers(init.headers).get("content-type") || "";
      if (contentType.includes("application/json")) {
        const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
        requestInit = { ...init, body: JSON.stringify({ data: encryptData(body) }) };
      }
    }

    const response = await originalFetch(input, requestInit);
    if (!isApiRequest || !response.headers.get("content-type")?.includes("application/json")) {
      return response;
    }

    const envelope = await response.clone().json();
    if (!envelope || typeof envelope.data !== "string") return response;

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.set("content-type", "application/json");
    return new Response(JSON.stringify(decryptData(envelope.data)), {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}