import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Server-to-server (S2S) Bearer token authentication helper for internal endpoints.
 *
 * Verifies that the incoming request contains an `Authorization: Bearer <token>`
 * header matching the configured `INTERNAL_S2S_SECRET` using a constant-time comparison.
 * Fails closed if `INTERNAL_S2S_SECRET` is unset or empty.
 */
export function isAuthorizedS2SRequest(
  request: Request,
  configuredSecret = process.env.INTERNAL_S2S_SECRET?.trim()
): boolean {
  if (!configuredSecret) {
    return false;
  }

  const authHeader = request.headers.get("authorization")?.trim();
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return false;
  }

  const tokenBuf = Buffer.from(token, "utf8");
  const secretBuf = Buffer.from(configuredSecret, "utf8");

  if (tokenBuf.length !== secretBuf.length) {
    return false;
  }

  return timingSafeEqual(tokenBuf, secretBuf);
}

export function unauthorizedS2SResponse() {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Unauthorized",
      },
    },
    { status: 401 }
  );
}
