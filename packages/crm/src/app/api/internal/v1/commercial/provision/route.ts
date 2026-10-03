import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db as defaultDb } from "@/db";
import { organizations, users } from "@/db/schema";
import { isAuthorizedS2SRequest, unauthorizedS2SResponse } from "@/lib/auth/internal-s2s";
import { createAnonymousWorkspace as defaultCreateAnonymousWorkspace } from "@/lib/billing/anonymous-workspace";
import { claimAnonymousWorkspaceForEmail as defaultClaimAnonymousWorkspaceForEmail } from "@/lib/billing/orgs";
import { createDodoPlatformCheckout as defaultCreateDodoPlatformCheckout } from "@/lib/billing/dodo-checkout";

export const runtime = "nodejs";

export type ProvisionInput = {
  prospectId: string;
  companyName: string;
  customerName: string;
  customerEmail: string;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
};

export type ProvisionSuccessResponse = {
  ok: true;
  status: "CHECKOUT_READY";
  prospectId: string;
  organizationId: string;
  userId: string;
  slug: string;
  checkoutUrl: string;
};

export type ProvisionDeps = {
  db: typeof defaultDb;
  createAnonymousWorkspace: typeof defaultCreateAnonymousWorkspace;
  claimAnonymousWorkspaceForEmail: typeof defaultClaimAnonymousWorkspaceForEmail;
  createDodoPlatformCheckout: typeof defaultCreateDodoPlatformCheckout;
};

const defaultDeps: ProvisionDeps = {
  db: defaultDb,
  createAnonymousWorkspace: defaultCreateAnonymousWorkspace,
  claimAnonymousWorkspaceForEmail: defaultClaimAnonymousWorkspaceForEmail,
  createDodoPlatformCheckout: defaultCreateDodoPlatformCheckout,
};

// In-flight concurrency lock to prevent duplicate creation during simultaneous requests within the same process
const inFlightProspects = new Map<string, Promise<ProvisionSuccessResponse>>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateProvisionPayload(body: unknown): {
  valid: true;
  data: ProvisionInput;
} | {
  valid: false;
  message: string;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, message: "Request body must be a JSON object" };
  }

  const record = body as Record<string, unknown>;

  const prospectId = typeof record.prospectId === "string" ? record.prospectId.trim() : "";
  if (!prospectId) {
    return { valid: false, message: "prospectId is required and must be a non-empty string" };
  }

  const companyName = typeof record.companyName === "string" ? record.companyName.trim() : "";
  if (!companyName) {
    return { valid: false, message: "companyName is required and must be a non-empty string" };
  }

  const customerName = typeof record.customerName === "string" ? record.customerName.trim() : "";
  if (!customerName) {
    return { valid: false, message: "customerName is required and must be a non-empty string" };
  }

  const customerEmail = typeof record.customerEmail === "string" ? record.customerEmail.trim() : "";
  if (!customerEmail || !EMAIL_REGEX.test(customerEmail)) {
    return { valid: false, message: "customerEmail is required and must be a valid email address" };
  }

  const phone = typeof record.phone === "string" ? record.phone.trim() || null : null;
  const city = typeof record.city === "string" ? record.city.trim() || null : null;
  const state = typeof record.state === "string" ? record.state.trim() || null : null;

  return {
    valid: true,
    data: {
      prospectId,
      companyName,
      customerName,
      customerEmail,
      phone,
      city,
      state,
    },
  };
}

async function resolveExistingOrgCheckout(
  existingOrg: {
    id: string;
    slug: string;
    ownerId: string | null;
    settings: unknown;
  },
  input: ProvisionInput,
  deps: ProvisionDeps
): Promise<ProvisionSuccessResponse> {
  let userId = existingOrg.ownerId ?? "";
  if (!userId) {
    const [userRow] = await deps.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.orgId, existingOrg.id))
      .limit(1);
    if (userRow) {
      userId = userRow.id;
    }
  }

  const orgSettings = (existingOrg.settings as Record<string, unknown>) ?? {};
  let checkoutUrl = typeof orgSettings.checkoutUrl === "string" ? orgSettings.checkoutUrl : undefined;

  // Partial retry: org exists from earlier attempt, but checkout was not created or cached
  if (!checkoutUrl) {
    const checkoutResult = await deps.createDodoPlatformCheckout({
      orgId: existingOrg.id,
      customerEmail: input.customerEmail,
      customerName: input.customerName,
    });
    if (!checkoutResult.checkoutUrl) {
      throw new Error("Dodo checkout session did not return a valid checkout URL");
    }
    checkoutUrl = checkoutResult.checkoutUrl;

    await deps.db
      .update(organizations)
      .set({
        settings: sql`COALESCE(${organizations.settings}, '{}'::jsonb) || ${JSON.stringify({ checkoutUrl })}::jsonb`,
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, existingOrg.id));
  }

  return {
    ok: true,
    status: "CHECKOUT_READY",
    prospectId: input.prospectId,
    organizationId: existingOrg.id,
    userId,
    slug: existingOrg.slug,
    checkoutUrl,
  };
}

export async function provisionCommercialWorkspace(
  input: ProvisionInput,
  customDeps?: Partial<ProvisionDeps>
): Promise<ProvisionSuccessResponse> {
  const deps: ProvisionDeps = { ...defaultDeps, ...customDeps };
  const { prospectId, companyName, customerName, customerEmail, phone, city, state } = input;
  const normalizedEmail = customerEmail.toLowerCase();

  // 1. Check if workspace already exists for this prospectId
  const [existingOrg] = await deps.db
    .select({
      id: organizations.id,
      slug: organizations.slug,
      ownerId: organizations.ownerId,
      settings: organizations.settings,
    })
    .from(organizations)
    .where(sql`${organizations.settings}->>'revenueProspectId' = ${prospectId}`)
    .limit(1);

  if (existingOrg) {
    return resolveExistingOrgCheckout(existingOrg, input, deps);
  }

  // 2. Workspace does not exist: create anonymous HVAC workspace with revenueProspectId in base settings.
  // The PostgreSQL unique index `organizations_revenue_prospect_id_uidx` prevents concurrent multi-process duplicates.
  let org;
  try {
    org = await deps.createAnonymousWorkspace({
      name: companyName,
      industry: "hvac",
      city: city || null,
      state: state || null,
      phone: phone || null,
      email: customerEmail,
      revenueProspectId: prospectId,
    });
  } catch (error: unknown) {
    const errorRecord = error as { code?: string; message?: string };
    const isUniqueViolation =
      errorRecord?.code === "23505" ||
      String(errorRecord?.message).includes("unique constraint") ||
      String(errorRecord?.message).includes("organizations_revenue_prospect_id_uidx");

    if (isUniqueViolation) {
      // Re-query for the org created concurrently by the winning process
      const [racedOrg] = await deps.db
        .select({
          id: organizations.id,
          slug: organizations.slug,
          ownerId: organizations.ownerId,
          settings: organizations.settings,
        })
        .from(organizations)
        .where(sql`${organizations.settings}->>'revenueProspectId' = ${prospectId}`)
        .limit(1);

      if (racedOrg) {
        return resolveExistingOrgCheckout(racedOrg, input, deps);
      }
    }
    throw error;
  }

  // 3. Claim workspace for customer email
  let userId = "";
  const claimResult = await deps.claimAnonymousWorkspaceForEmail(
    org.orgId,
    customerEmail,
    customerName
  );

  if (claimResult.ok) {
    userId = claimResult.userId;
  } else if (claimResult.reason === "email_taken") {
    const [existingUser] = await deps.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existingUser) {
      await deps.db
        .update(organizations)
        .set({ ownerId: existingUser.id, updatedAt: new Date() })
        .where(eq(organizations.id, org.orgId));
      userId = existingUser.id;
    } else {
      throw new Error("Failed to claim workspace: customer email conflict");
    }
  } else {
    throw new Error(`Failed to claim workspace: ${claimResult.reason}`);
  }

  // 4. Create Dodo HVAC platform checkout
  const checkout = await deps.createDodoPlatformCheckout({
    orgId: org.orgId,
    customerEmail,
    customerName,
  });
  if (!checkout.checkoutUrl) {
    throw new Error("Dodo checkout session did not return a valid checkout URL");
  }
  const checkoutUrl = checkout.checkoutUrl;

  // 5. Cache checkoutUrl in settings for idempotency (and phone if provided)
  const patch: Record<string, unknown> = {
    checkoutUrl,
  };
  if (phone) {
    patch.phone = phone;
  }

  await deps.db
    .update(organizations)
    .set({
      settings: sql`COALESCE(${organizations.settings}, '{}'::jsonb) || ${JSON.stringify(patch)}::jsonb`,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, org.orgId));

  return {
    ok: true,
    status: "CHECKOUT_READY",
    prospectId,
    organizationId: org.orgId,
    userId,
    slug: org.slug,
    checkoutUrl,
  };
}

export async function POST(request: Request, customDeps?: Partial<ProvisionDeps>) {
  if (!isAuthorizedS2SRequest(request)) {
    return unauthorizedS2SResponse();
  }

  const body = await request.json().catch(() => null);
  const validation = validateProvisionPayload(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_REQUEST",
          message: validation.message,
        },
      },
      { status: 400 }
    );
  }

  const { prospectId } = validation.data;

  // In-process concurrency deduplication: join in-flight promise if one is already running
  const inFlight = inFlightProspects.get(prospectId);
  if (inFlight) {
    try {
      const result = await inFlight;
      return NextResponse.json(result);
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "PROVISION_FAILED",
            message: error instanceof Error ? error.message : "Commercial provisioning failed",
          },
        },
        { status: 500 }
      );
    }
  }

  const provisionPromise = provisionCommercialWorkspace(validation.data, customDeps);
  inFlightProspects.set(prospectId, provisionPromise);

  try {
    const result = await provisionPromise;
    return NextResponse.json(result);
  } catch (error) {
    console.error("[commercial/provision] provisioning failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "PROVISION_FAILED",
          message: error instanceof Error ? error.message : "Commercial provisioning failed",
        },
      },
      { status: 500 }
    );
  } finally {
    inFlightProspects.delete(prospectId);
  }
}
