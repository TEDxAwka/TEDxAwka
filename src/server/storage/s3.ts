import "server-only";
import { createHash, createHmac } from "node:crypto";
import { env } from "@/lib/env";

const sha256 = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");
const hmac = (key: Uint8Array | string, value: string) => createHmac("sha256", key).update(value).digest();

function objectUrl(key: string): URL {
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  if (env.STORAGE_ENDPOINT) {
    const base = new URL(env.STORAGE_ENDPOINT);
    const prefix = base.pathname.replace(/\/$/, "").split("/").filter(Boolean).map((part) => encodeURIComponent(decodeURIComponent(part))).join("/");
    base.pathname = "/" + [prefix, encodeURIComponent(env.STORAGE_BUCKET), encodedKey].filter(Boolean).join("/");
    if (base.protocol !== "https:" && base.hostname !== "localhost" && base.hostname !== "127.0.0.1") throw new Error("Media storage endpoint must use HTTPS.");
    return base;
  }
  return new URL("https://" + env.STORAGE_BUCKET + ".s3." + env.STORAGE_REGION + ".amazonaws.com/" + encodedKey);
}

function authorization(method: "GET" | "PUT" | "DELETE", url: URL, payloadHash: string, contentType?: string): Record<string, string> {
  if (!env.STORAGE_ACCESS_KEY_ID || !env.STORAGE_SECRET_ACCESS_KEY) throw new Error("Configure STORAGE_ACCESS_KEY_ID and STORAGE_SECRET_ACCESS_KEY before uploading media.");
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const headers: Record<string, string> = { host: url.host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate };
  if (contentType) headers["content-type"] = contentType;
  const names = Object.keys(headers).sort();
  const canonicalHeaders = names.map((name) => name + ":" + headers[name].trim() + "\n").join("");
  const signedHeaders = names.join(";");
  const canonicalRequest = [method, url.pathname, url.searchParams.toString(), canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = date + "/" + env.STORAGE_REGION + "/s3/aws4_request";
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const dateKey = hmac("AWS4" + env.STORAGE_SECRET_ACCESS_KEY, date);
  const regionKey = hmac(dateKey, env.STORAGE_REGION);
  const serviceKey = hmac(regionKey, "s3");
  const signingKey = hmac(serviceKey, "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  headers.Authorization = "AWS4-HMAC-SHA256 Credential=" + env.STORAGE_ACCESS_KEY_ID + "/" + scope + ", SignedHeaders=" + signedHeaders + ", Signature=" + signature;
  return headers;
}

export async function putStoredObject(key: string, body: Uint8Array, contentType: string): Promise<void> {
  const url = objectUrl(key);
  const headers = authorization("PUT", url, sha256(body), contentType);
  const payload = new Blob([new Uint8Array(body)], { type: contentType });
  const response = await fetch(url, { method: "PUT", headers, body: payload });
  if (!response.ok) throw new Error("Media storage upload failed (" + response.status + "). Check the bucket, endpoint, and credentials.");
}

export async function getStoredObject(key: string): Promise<{ body: Uint8Array; contentType: string | null }> {
  const url = objectUrl(key);
  const headers = authorization("GET", url, sha256(new Uint8Array()));
  const response = await fetch(url, { method: "GET", headers, cache: "no-store" });
  if (!response.ok) throw new Error("Media asset could not be read from storage.");
  return { body: new Uint8Array(await response.arrayBuffer()), contentType: response.headers.get("content-type") };
}

export async function deleteStoredObject(key: string): Promise<void> {
  const url = objectUrl(key);
  const headers = authorization("DELETE", url, sha256(new Uint8Array()));
  const response = await fetch(url, { method: "DELETE", headers });
  if (!response.ok && response.status !== 404) throw new Error("Stored media cleanup failed.");
}
