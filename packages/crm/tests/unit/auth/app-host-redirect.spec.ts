// packages/crm/tests/unit/auth/app-host-redirect.spec.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  isExemptHost,
  normalizeHost,
  resolveAppHostRedirectTarget,
  resolveServerAppOrigin,
} from "../../../src/lib/auth/app-host-redirect";

const APP = "https://app.seldonframe.com";
const AVORLIO_APP = "https://app.avorlio.com";

describe("resolveAppHostRedirectTarget", () => {
  test("www host → app-origin URL with path and query byte-identical", () => {
    const target = resolveAppHostRedirectTarget({
      requestHost: "www.seldonframe.com",
      appOrigin: APP,
      path: "/record",
      search: "?session=abc-123&claimed=1&shared=x%20y",
    });
    assert.equal(target, "https://app.seldonframe.com/record?session=abc-123&claimed=1&shared=x%20y");
  });

  test("apex host redirects too", () => {
    const target = resolveAppHostRedirectTarget({
      requestHost: "seldonframe.com", appOrigin: APP, path: "/record", search: "",
    });
    assert.equal(target, "https://app.seldonframe.com/record");
  });

  test("already on app host → null", () => {
    assert.equal(
      resolveAppHostRedirectTarget({ requestHost: "app.seldonframe.com", appOrigin: APP, path: "/record", search: "?a=1" }),
      null,
    );
  });

  test("exempt hosts → null (localhost, 127.0.0.1, vercel preview, empty)", () => {
    for (const host of ["localhost", "localhost:3000", "127.0.0.1", "my-preview.vercel.app", ""]) {
      assert.equal(
        resolveAppHostRedirectTarget({ requestHost: host, appOrigin: APP, path: "/record", search: "" }),
        null,
        host || "(empty)",
      );
    }
  });

  test("Avorlio prod host with inlined localhost appOrigin NEVER redirects to localhost", () => {
    // Regression test for production incident where app.avorlio.com redirected to http://localhost:3000/login
    for (const localhostOrigin of ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost"]) {
      assert.equal(
        resolveAppHostRedirectTarget({
          requestHost: "app.avorlio.com",
          appOrigin: localhostOrigin,
          path: "/login",
          search: "",
        }),
        null,
        `Must not redirect app.avorlio.com to ${localhostOrigin}`,
      );
    }
  });

  test("Avorlio marketing host with inlined localhost appOrigin NEVER redirects to localhost", () => {
    assert.equal(
      resolveAppHostRedirectTarget({
        requestHost: "www.avorlio.com",
        appOrigin: "http://localhost:3000",
        path: "/login",
        search: "",
      }),
      null,
    );
  });

  test("Avorlio marketing host redirects cleanly to canonical app host", () => {
    const target = resolveAppHostRedirectTarget({
      requestHost: "www.avorlio.com",
      appOrigin: AVORLIO_APP,
      path: "/login",
      search: "?callbackUrl=https%3A%2F%2Fapp.avorlio.com%2Fdashboard",
    });
    assert.equal(
      target,
      "https://app.avorlio.com/login?callbackUrl=https%3A%2F%2Fapp.avorlio.com%2Fdashboard",
    );
  });

  test("Avorlio app host already on app host returns null", () => {
    assert.equal(
      resolveAppHostRedirectTarget({
        requestHost: "app.avorlio.com",
        appOrigin: AVORLIO_APP,
        path: "/login",
        search: "",
      }),
      null,
    );
  });

  test("malformed appOrigin safely returns null without throwing", () => {
    assert.equal(
      resolveAppHostRedirectTarget({
        requestHost: "app.avorlio.com",
        appOrigin: "not-a-valid-url",
        path: "/login",
        search: "",
      }),
      null,
    );
  });
});

describe("resolveServerAppOrigin", () => {
  test("prioritizes AUTH_URL over build-inlined NEXT_PUBLIC_APP_URL", () => {
    const origin = resolveServerAppOrigin({
      AUTH_URL: "https://app.avorlio.com",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    assert.equal(origin, "https://app.avorlio.com");
  });

  test("prioritizes NEXTAUTH_URL over build-inlined NEXT_PUBLIC_APP_URL", () => {
    const origin = resolveServerAppOrigin({
      NEXTAUTH_URL: "https://app.avorlio.com/",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    assert.equal(origin, "https://app.avorlio.com");
  });

  test("prioritizes APP_URL over build-inlined NEXT_PUBLIC_APP_URL", () => {
    const origin = resolveServerAppOrigin({
      APP_URL: "https://app.avorlio.com",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    assert.equal(origin, "https://app.avorlio.com");
  });

  test("uses runtime NEXT_PUBLIC_APP_URL if server-only vars are unset", () => {
    const origin = resolveServerAppOrigin({
      NEXT_PUBLIC_APP_URL: "https://staging.app.avorlio.com",
    });
    assert.equal(origin, "https://staging.app.avorlio.com");
  });

  test("falls back to default production app origin when env is empty", () => {
    const origin = resolveServerAppOrigin({});
    assert.equal(origin, "https://app.seldonframe.com");
  });

  test("strips trailing slashes from resolved origin", () => {
    assert.equal(
      resolveServerAppOrigin({ APP_URL: "https://app.avorlio.com///" }),
      "https://app.avorlio.com",
    );
  });
});

describe("host helpers", () => {
  test("normalizeHost lowercases, trims, strips port", () => {
    assert.equal(normalizeHost(" WWW.SeldonFrame.com:443 "), "www.seldonframe.com");
  });
  test("isExemptHost matrix", () => {
    assert.equal(isExemptHost("localhost"), true);
    assert.equal(isExemptHost("x.vercel.app"), true);
    assert.equal(isExemptHost("www.seldonframe.com"), false);
  });
});
