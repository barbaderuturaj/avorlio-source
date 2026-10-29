// packages/crm/src/lib/auth/app-host-redirect.ts
//
// 2026-07-04 — Prod incident: Google OAuth failed with
// `InvalidCheck: pkceCodeVerifier value could not be parsed` because sign-in
// was INITIATED on the marketing host (www.seldonframe.com — the /try → Save
// → /signup flow renders there). NextAuth's pkce/state cookies are HOST-ONLY
// (no cookies.domain override in authConfig — see the PKCE-cookie note in
// lib/auth/signup-redirect.ts), so they're set on www but Google calls back
// to app.seldonframe.com/api/auth/callback/google, where those cookies don't
// exist (log-confirmed: `callback pkce cookie { present:false }`,
// `hasState:false`). Email magic-link is unaffected (token travels in the
// URL, not a cookie). Fix: pin this page to the app host with a
// server-side redirect BEFORE any auth cookie gets set, preserving the full
// query string (callbackUrl carries the /claim-build token round-trip).
// Local dev and Vercel preview hosts are exempt so those flows are unchanged.
//
// 2026-07-15 — extracted from (auth)/signup/page.tsx so /record can pin to the
// app host with the SAME policy (claim-flow origin fix — a www-recorded session
// could never see the app-host login, and the compile POST 401'd; see
// docs/superpowers/specs/2026-07-15-claim-flow-origin-fix-design.md).
//
// 2026-10-15 — Avorlio login redirect fix: Next.js inlines `process.env.NEXT_PUBLIC_*`
// at build time. When built with a localhost default, `NEXT_PUBLIC_APP_URL`
// was baked into Server Components as "http://localhost:3000", ignoring runtime
// container env and redirecting production traffic to localhost.
// Added resolveServerAppOrigin() to prioritize runtime server-only env vars
// (APP_URL, AUTH_URL, NEXTAUTH_URL) and added a guard in resolveAppHostRedirectTarget
// preventing any redirect from an external/production host to localhost/exempt hosts.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { resolveAppOrigin } from "@/lib/marketplace/buy-box-auth";

export function normalizeHost(host: string) {
  return host.trim().toLowerCase().replace(/:\d+$/, "");
}

export function isExemptHost(host: string) {
  return (
    host === "" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".vercel.app")
  );
}

/**
 * Resolves the canonical app origin for server-side host redirection.
 *
 * In Next.js, `process.env.NEXT_PUBLIC_*` is statically replaced at build time.
 * Server-only variables (APP_URL, AUTH_URL, NEXTAUTH_URL) are NOT inlined at build
 * time and are evaluated dynamically at runtime from the container environment.
 * Bracket notation `env["NEXT_PUBLIC_APP_URL"]` also reads dynamic process.env in Node.
 */
export function resolveServerAppOrigin(
  env: Record<string, string | undefined> = process.env
): string {
  const runtimeCandidate =
    env.APP_URL?.trim() ||
    env.AUTH_URL?.trim() ||
    env.NEXTAUTH_URL?.trim() ||
    env["NEXT_PUBLIC_APP_URL"]?.trim();

  if (runtimeCandidate) {
    return runtimeCandidate.replace(/\/+$/, "");
  }

  return resolveAppOrigin(env.NEXT_PUBLIC_APP_URL);
}

/** Pure core — null means "already in the right place / exempt, don't redirect". */
export function resolveAppHostRedirectTarget(input: {
  requestHost: string;
  appOrigin: string;
  path: string;
  search: string;
}): string | null {
  const requestHost = normalizeHost(input.requestHost);
  if (isExemptHost(requestHost)) return null;

  let appHost = "";
  try {
    appHost = normalizeHost(new URL(input.appOrigin).host);
  } catch {
    return null;
  }

  // Guard: NEVER redirect a non-exempt host (e.g. app.avorlio.com, www.avorlio.com)
  // to an exempt host (localhost, 127.0.0.1, etc.). If the resolved app origin is
  // localhost due to build-time inlining or missing env, suppressing the redirect
  // prevents crashing production users with localhost redirects.
  if (isExemptHost(appHost)) return null;

  if (requestHost === appHost) return null;
  return `${input.appOrigin}${input.path}${input.search}`;
}

export async function redirectToAppHostIfNeeded(path: string, search: string) {
  const requestHost = (await headers()).get("host") ?? "";
  const target = resolveAppHostRedirectTarget({
    requestHost,
    appOrigin: resolveServerAppOrigin(),
    path,
    search,
  });
  if (target) redirect(target);
}
