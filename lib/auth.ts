import crypto from "node:crypto";
import type { NextRequest } from "next/server";

const SESSION_SECRET = process.env.SESSION_SECRET ?? "bubble-session-secret";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? "bubble123";
}

export function createAdminSession() {
  const payload = JSON.stringify({
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 12
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifyAdminSession(token: string) {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature || sign(encoded) !== signature) {
    return false;
  }

  const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as { exp: number };
  return payload.exp > Date.now();
}

export function isAuthorized(request: NextRequest) {
  const token = request.cookies.get("bubble-admin-session")?.value;
  return token ? verifyAdminSession(token) : false;
}

function sign(value: string) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
}
