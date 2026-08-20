import CryptoJS from "crypto-js";
import { NextRequest, NextResponse } from "next/server";

export const API_ENCRYPTION_KEY: string = process.env.HASH_KEY ?? "";

if (!API_ENCRYPTION_KEY) {
  throw new Error("HASH_KEY is not configured");
}

export function encryptData(value: unknown): string {
  return CryptoJS.AES.encrypt(JSON.stringify(value), API_ENCRYPTION_KEY).toString();
}

export function decryptData(valueToDecrypt: string): unknown {
  const decrypted = CryptoJS.AES.decrypt(valueToDecrypt, API_ENCRYPTION_KEY).toString(
    CryptoJS.enc.Utf8
  );

  if (!decrypted) {
    throw new Error("Unable to decrypt API payload");
  }

  const decryptedValue = JSON.parse(decrypted);
  console.log("Decrypted API value:", decryptedValue);
  return decryptedValue;
}

export function encryptedJsonResponse(
  payload: unknown,
  init?: ResponseInit
): NextResponse {
  return NextResponse.json({ data: encryptData(payload) }, init);
}

export function withEncryptedApi<T extends (...args: any[]) => Promise<Response>>(
  handler: T
): T {
  return (async (request: NextRequest, ...args: unknown[]) => {
    try {
      const decryptedRequest = request && typeof request.json === "function" ? new Proxy(request, {
        get(target, property, receiver) {
          if (property === "json") {
            return async () => {
              const body = await target.json();
              if (!body || typeof body.data !== "string") return body;
              return decryptData(body.data);
            };
          }
          return Reflect.get(target, property, receiver);
        },
      }) : request;

      const response = await handler(decryptedRequest, ...args);
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return response;

      const body = JSON.parse(await response.text());
      return encryptedJsonResponse(body, { status: response.status });
    } catch (error) {
      console.error("API encryption error:", error);
      return encryptedJsonResponse(
        { success: false, message: "Invalid encrypted API payload" },
        { status: 400 }
      );
    }
  }) as T;
}