import { describe, test, afterEach } from "node:test";
import assert from "node:assert/strict";

import { isAuthorizedS2SRequest } from "../../../src/lib/auth/internal-s2s";
import {
  validateProvisionPayload,
  provisionCommercialWorkspace,
  POST,
  type ProvisionDeps,
  type ProvisionInput,
} from "../../../src/app/api/internal/v1/commercial/provision/route";
import { resolveCommercialStatus } from "../../../src/app/api/internal/v1/commercial/status/[organizationId]/route";

describe("S2S Commercial Handoff — Internal Auth", () => {
  const originalSecret = process.env.INTERNAL_S2S_SECRET;

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.INTERNAL_S2S_SECRET;
    } else {
      process.env.INTERNAL_S2S_SECRET = originalSecret;
    }
  });

  test("rejects when INTERNAL_S2S_SECRET is unset (fail-closed)", () => {
    delete process.env.INTERNAL_S2S_SECRET;
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer some-token" },
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("rejects when INTERNAL_S2S_SECRET is empty string (fail-closed)", () => {
    process.env.INTERNAL_S2S_SECRET = "   ";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer some-token" },
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("rejects request missing Authorization header", () => {
    process.env.INTERNAL_S2S_SECRET = "test-s2s-secret-123";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("rejects non-Bearer authorization scheme", () => {
    process.env.INTERNAL_S2S_SECRET = "test-s2s-secret-123";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Basic test-s2s-secret-123" },
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("rejects mismatched token", () => {
    process.env.INTERNAL_S2S_SECRET = "test-s2s-secret-123";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer wrong-secret" },
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("rejects token of different length without throwing", () => {
    process.env.INTERNAL_S2S_SECRET = "secret";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer longer-secret-than-expected" },
    });
    assert.equal(isAuthorizedS2SRequest(req), false);
  });

  test("accepts matching Bearer token", () => {
    process.env.INTERNAL_S2S_SECRET = "super-secret-production-key-456";
    const req = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer super-secret-production-key-456" },
    });
    assert.equal(isAuthorizedS2SRequest(req), true);
  });
});

describe("S2S Commercial Provision — Payload Validation", () => {
  test("rejects non-object body", () => {
    const res = validateProvisionPayload(null);
    assert.equal(res.valid, false);
  });

  test("rejects missing prospectId", () => {
    const res = validateProvisionPayload({
      companyName: "Apex HVAC",
      customerName: "Alice Smith",
      customerEmail: "alice@example.com",
    });
    assert.equal(res.valid, false);
    if (!res.valid) assert.match(res.message, /prospectId/i);
  });

  test("rejects missing companyName", () => {
    const res = validateProvisionPayload({
      prospectId: "rev_123",
      customerName: "Alice Smith",
      customerEmail: "alice@example.com",
    });
    assert.equal(res.valid, false);
    if (!res.valid) assert.match(res.message, /companyName/i);
  });

  test("rejects invalid customerEmail", () => {
    const res = validateProvisionPayload({
      prospectId: "rev_123",
      companyName: "Apex HVAC",
      customerName: "Alice Smith",
      customerEmail: "not-an-email",
    });
    assert.equal(res.valid, false);
    if (!res.valid) assert.match(res.message, /customerEmail/i);
  });

  test("accepts valid payload and trims optional fields", () => {
    const res = validateProvisionPayload({
      prospectId: "  rev_123  ",
      companyName: " Apex HVAC Pros ",
      customerName: " Alice Smith ",
      customerEmail: " alice@example.com ",
      phone: " +15551234567 ",
      city: " Austin ",
      state: " TX ",
    });
    assert.equal(res.valid, true);
    if (res.valid) {
      assert.equal(res.data.prospectId, "rev_123");
      assert.equal(res.data.companyName, "Apex HVAC Pros");
      assert.equal(res.data.customerEmail, "alice@example.com");
      assert.equal(res.data.phone, "+15551234567");
      assert.equal(res.data.city, "Austin");
      assert.equal(res.data.state, "TX");
    }
  });
});

describe("S2S Commercial Provision — Concurrency & Idempotency Hardening", () => {
  const sampleInput: ProvisionInput = {
    prospectId: "rev_prospect_999",
    companyName: "Austin Elite Heating & Air",
    customerName: "Bob Builder",
    customerEmail: "bob@austinelitehvac.com",
    phone: "+15125550199",
    city: "Austin",
    state: "TX",
  };

  test("A. Sequential duplicate requests: returns existing workspace & cached checkout without recreating", async () => {
    let anonymousCount = 0;
    let claimCount = 0;
    let dodoCount = 0;

    let storedOrg: {
      id: string;
      slug: string;
      ownerId: string | null;
      settings: any;
    } | null = null;

    const mockDeps: ProvisionDeps = {
      createAnonymousWorkspace: async (input) => {
        anonymousCount++;
        storedOrg = {
          id: "org-seq-1",
          slug: "austin-elite",
          ownerId: null,
          settings: { revenueProspectId: input.revenueProspectId },
        };
        return {
          orgId: storedOrg.id,
          slug: storedOrg.slug,
          name: input.name,
          bearerToken: "wst_fake",
          bearerTokenExpiresAt: new Date(),
          installedBlocks: [],
        };
      },
      claimAnonymousWorkspaceForEmail: async () => {
        claimCount++;
        if (storedOrg) storedOrg.ownerId = "user-seq-1";
        return { ok: true, userId: "user-seq-1", userExisted: false };
      },
      createDodoPlatformCheckout: async () => {
        dodoCount++;
        return { checkoutUrl: "https://checkout.dodopayments.com/buy/session_seq" };
      },
      db: {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => (storedOrg ? [storedOrg] : []),
            }),
          }),
        }),
        update: () => ({
          set: (vals: any) => ({
            where: async () => {
              if (storedOrg && vals.settings) {
                storedOrg.settings = { ...storedOrg.settings, checkoutUrl: "https://checkout.dodopayments.com/buy/session_seq" };
              }
            },
          }),
        }),
      } as any,
    };

    // First request
    const first = await provisionCommercialWorkspace(sampleInput, mockDeps);
    assert.equal(first.ok, true);
    assert.equal(first.organizationId, "org-seq-1");
    assert.equal(anonymousCount, 1);
    assert.equal(claimCount, 1);
    assert.equal(dodoCount, 1);

    // Second sequential request with SAME prospectId
    const second = await provisionCommercialWorkspace(sampleInput, mockDeps);
    assert.equal(second.ok, true);
    assert.equal(second.organizationId, "org-seq-1");
    assert.equal(second.checkoutUrl, first.checkoutUrl);

    // Guarantees: exactly 1 org and 1 checkout created
    assert.equal(anonymousCount, 1);
    assert.equal(claimCount, 1);
    assert.equal(dodoCount, 1);
  });

  test("B. Concurrent duplicate requests within one process: in-flight lock shares identical promise", async () => {
    process.env.INTERNAL_S2S_SECRET = "test-secret";

    let provisionCalls = 0;
    const bodyStr = JSON.stringify(sampleInput);

    const mockDeps: ProvisionDeps = {
      createAnonymousWorkspace: async (input) => {
        provisionCalls++;
        await new Promise((resolve) => setTimeout(resolve, 15));
        return {
          orgId: "org-in-flight-1",
          slug: "austin-in-flight",
          name: input.name,
          bearerToken: "wst_fake",
          bearerTokenExpiresAt: new Date(),
          installedBlocks: [],
        };
      },
      claimAnonymousWorkspaceForEmail: async () => ({ ok: true, userId: "user-1", userExisted: false }),
      createDodoPlatformCheckout: async () => ({ checkoutUrl: "https://checkout.dodopayments.com/buy/session_in_flight" }),
      db: {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => [],
            }),
          }),
        }),
        update: () => ({
          set: () => ({
            where: async () => {},
          }),
        }),
      } as any,
    };

    const req1 = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer test-secret", "content-type": "application/json" },
      body: bodyStr,
    });
    const req2 = new Request("http://localhost/api/internal/v1/commercial/provision", {
      method: "POST",
      headers: { authorization: "Bearer test-secret", "content-type": "application/json" },
      body: bodyStr,
    });

    const [res1, res2] = await Promise.all([POST(req1, mockDeps), POST(req2, mockDeps)]);
    const json1 = await res1.json();
    const json2 = await res2.json();

    assert.equal(json1.ok, true);
    assert.equal(json2.ok, true);
    assert.equal(json1.organizationId, "org-in-flight-1");
    assert.equal(json2.organizationId, "org-in-flight-1");
    assert.equal(json1.checkoutUrl, json2.checkoutUrl);
    // Guarantees: createAnonymousWorkspace was called only once despite 2 parallel requests
    assert.equal(provisionCalls, 1);
  });

  test("C & D. Multi-process database race: PostgreSQL unique constraint violation triggers winner-adoption", async () => {
    let processACalls = 0;
    let processBCalls = 0;

    let committedOrg: {
      id: string;
      slug: string;
      ownerId: string | null;
      settings: any;
    } | null = null;

    // Process A: Wins the race and inserts into DB first
    const processADeps: ProvisionDeps = {
      createAnonymousWorkspace: async (input) => {
        processACalls++;
        committedOrg = {
          id: "org-winner-uuid",
          slug: "austin-winner",
          ownerId: null,
          settings: { revenueProspectId: input.revenueProspectId },
        };
        return {
          orgId: committedOrg.id,
          slug: committedOrg.slug,
          name: input.name,
          bearerToken: "wst_fake",
          bearerTokenExpiresAt: new Date(),
          installedBlocks: [],
        };
      },
      claimAnonymousWorkspaceForEmail: async () => {
        if (committedOrg) committedOrg.ownerId = "user-winner-uuid";
        return { ok: true, userId: "user-winner-uuid", userExisted: false };
      },
      createDodoPlatformCheckout: async () => {
        return { checkoutUrl: "https://checkout.dodopayments.com/buy/session_winner" };
      },
      db: {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => [], // initially not found
            }),
          }),
        }),
        update: () => ({
          set: (vals: any) => ({
            where: async () => {
              if (committedOrg) {
                committedOrg.settings = { ...committedOrg.settings, checkoutUrl: "https://checkout.dodopayments.com/buy/session_winner" };
              }
            },
          }),
        }),
      } as any,
    };

    // Process B: Simulates second Node process. Its initial SELECT sees 0 rows (race condition).
    // When it tries to create the workspace, PostgreSQL rejects with 23505 (unique violation).
    // Process B's catch block re-queries and adopts Process A's organization!
    let processBSelectCount = 0;
    const processBDeps: ProvisionDeps = {
      createAnonymousWorkspace: async () => {
        processBCalls++;
        const pgUniqueError: any = new Error(
          'duplicate key value violates unique constraint "organizations_revenue_prospect_id_uidx"'
        );
        pgUniqueError.code = "23505";
        throw pgUniqueError;
      },
      claimAnonymousWorkspaceForEmail: async () => {
        throw new Error("Should not be called when unique constraint aborts");
      },
      createDodoPlatformCheckout: async () => {
        return { checkoutUrl: "https://checkout.dodopayments.com/buy/session_winner" };
      },
      db: {
        select: () => ({
          from: () => ({
            where: () => {
              processBSelectCount++;
              return {
                // Initial check: empty (didn't see Process A yet)
                // Second check in unique violation catch block: returns committedOrg from Process A!
                limit: async () => (processBSelectCount > 1 && committedOrg ? [committedOrg] : []),
              };
            },
          }),
        }),
        update: () => ({
          set: () => ({
            where: async () => {},
          }),
        }),
      } as any,
    };

    // Process A executes and commits
    const resultA = await provisionCommercialWorkspace(sampleInput, processADeps);
    assert.equal(resultA.ok, true);
    assert.equal(resultA.organizationId, "org-winner-uuid");

    // Process B encounters race condition in separate process
    const resultB = await provisionCommercialWorkspace(sampleInput, processBDeps);
    assert.equal(resultB.ok, true);
    assert.equal(resultB.organizationId, "org-winner-uuid");
    assert.equal(resultB.checkoutUrl, resultA.checkoutUrl);

    // EXACTLY ONE organization created
    assert.equal(processACalls, 1);
    assert.equal(processBCalls, 1); // Process B attempted insert, was rejected by DB constraint, and recovered cleanly
  });

  test("E. Retry still returns/reuses the existing organization", async () => {
    const mockDeps: ProvisionDeps = {
      createAnonymousWorkspace: async () => {
        throw new Error("Should never recreate on retry");
      },
      claimAnonymousWorkspaceForEmail: async () => {
        throw new Error("Should never reclaim on retry");
      },
      createDodoPlatformCheckout: async () => {
        throw new Error("Should never re-call checkout on full retry");
      },
      db: {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => [
                {
                  id: "org-existing-stable",
                  slug: "austin-stable",
                  ownerId: "user-existing-stable",
                  settings: {
                    revenueProspectId: sampleInput.prospectId,
                    checkoutUrl: "https://checkout.dodopayments.com/buy/session_stable",
                  },
                },
              ],
            }),
          }),
        }),
      } as any,
    };

    const res = await provisionCommercialWorkspace(sampleInput, mockDeps);
    assert.equal(res.ok, true);
    assert.equal(res.organizationId, "org-existing-stable");
    assert.equal(res.userId, "user-existing-stable");
    assert.equal(res.checkoutUrl, "https://checkout.dodopayments.com/buy/session_stable");
  });

  test("F. Partial checkout retry: org exists from earlier failure, creates missing checkout", async () => {
    let dodoCreated = 0;
    let settingsUpdated = false;

    const mockDeps: ProvisionDeps = {
      createAnonymousWorkspace: async () => {
        throw new Error("Should never recreate org on partial retry");
      },
      claimAnonymousWorkspaceForEmail: async () => {
        throw new Error("Should never reclaim on partial retry");
      },
      createDodoPlatformCheckout: async (input) => {
        dodoCreated++;
        assert.equal(input.orgId, "org-partial-retry");
        return { checkoutUrl: "https://checkout.dodopayments.com/buy/session_recovered" };
      },
      db: {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => [
                {
                  id: "org-partial-retry",
                  slug: "austin-partial",
                  ownerId: "user-partial-retry",
                  settings: {
                    revenueProspectId: sampleInput.prospectId,
                    // No checkoutUrl
                  },
                },
              ],
            }),
          }),
        }),
        update: () => ({
          set: () => ({
            where: async () => {
              settingsUpdated = true;
            },
          }),
        }),
      } as any,
    };

    const res = await provisionCommercialWorkspace(sampleInput, mockDeps);
    assert.equal(res.ok, true);
    assert.equal(res.organizationId, "org-partial-retry");
    assert.equal(res.checkoutUrl, "https://checkout.dodopayments.com/buy/session_recovered");
    assert.equal(dodoCreated, 1);
    assert.equal(settingsUpdated, true);
  });
});

describe("S2S Commercial Status — Resolution & Read-Only Checks", () => {
  test("returns null when organization is not found", async () => {
    const mockDb = {
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
    } as any;

    const result = await resolveCommercialStatus("non-existent-uuid", mockDb);
    assert.equal(result, null);
  });

  test("resolves status for existing organization with pending onboarding", async () => {
    const mockDb = {
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [
              {
                id: "org-status-uuid",
                slug: "apex-hvac",
                settings: { revenueProspectId: "rev_prospect_123" },
                subscription: { dodoStatus: "active", tier: "workspace" },
                plan: "workspace",
                archivedAt: null,
                ownerId: "user-owner-1",
              },
            ],
            orderBy: () => ({
              limit: async () => [
                { status: "pending" },
              ],
            }),
          }),
        }),
      }),
    } as any;

    const result = await resolveCommercialStatus("org-status-uuid", mockDb);
    assert.notEqual(result, null);
    if (result) {
      assert.equal(result.ok, true);
      assert.equal(result.organizationId, "org-status-uuid");
      assert.equal(result.revenueProspectId, "rev_prospect_123");
      assert.equal(result.slug, "apex-hvac");
      assert.equal(result.subscriptionStatus, "active");
      assert.equal(result.subscriptionTier, "workspace");
      assert.equal(result.onboardingStatus, "pending");
      assert.equal(result.archivedAt, null);
    }
  });

  test("resolves status when onboarding is completed", async () => {
    const mockDb = {
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [
              {
                id: "org-completed-uuid",
                slug: "apex-completed",
                settings: { revenueProspectId: "rev_prospect_456" },
                subscription: { dodoStatus: "active", tier: "workspace" },
                plan: "workspace",
                archivedAt: null,
                ownerId: "user-owner-1",
              },
            ],
            orderBy: () => ({
              limit: async () => [
                { status: "applied" },
              ],
            }),
          }),
        }),
      }),
    } as any;

    const result = await resolveCommercialStatus("org-completed-uuid", mockDb);
    assert.notEqual(result, null);
    if (result) {
      assert.equal(result.onboardingStatus, "completed");
    }
  });

  test("resolves not_started when no onboarding record exists", async () => {
    let callCount = 0;
    const mockDb = {
      select: () => ({
        from: () => ({
          where: () => {
            callCount++;
            return {
              limit: async () => {
                if (callCount === 1) {
                  return [
                    {
                      id: "org-fresh-uuid",
                      slug: "apex-fresh",
                      settings: { revenueProspectId: "rev_prospect_789" },
                      subscription: { dodoStatus: "pending" },
                      plan: "free",
                      archivedAt: null,
                      ownerId: "user-fresh-1",
                    },
                  ];
                }
                return [{ onboardingCompletedAt: null }];
              },
              orderBy: () => ({
                limit: async () => [],
              }),
            };
          },
        }),
      }),
    } as any;

    const result = await resolveCommercialStatus("org-fresh-uuid", mockDb);
    assert.notEqual(result, null);
    if (result) {
      assert.equal(result.subscriptionStatus, "pending");
      assert.equal(result.onboardingStatus, "not_started");
    }
  });
});
