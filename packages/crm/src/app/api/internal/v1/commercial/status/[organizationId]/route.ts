import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db as defaultDb } from "@/db";
import { organizations, users, onboardingLinks, type OrganizationSubscription } from "@/db/schema";
import { isAuthorizedS2SRequest, unauthorizedS2SResponse } from "@/lib/auth/internal-s2s";

export const runtime = "nodejs";

export type CommercialStatusResponse = {
  ok: true;
  organizationId: string;
  revenueProspectId: string | null;
  slug: string;
  subscriptionStatus: string;
  subscriptionTier: string;
  onboardingStatus: string;
  archivedAt: string | null;
};

export async function resolveCommercialStatus(
  organizationId: string,
  dbInstance = defaultDb
): Promise<CommercialStatusResponse | null> {
  const [org] = await dbInstance
    .select({
      id: organizations.id,
      slug: organizations.slug,
      settings: organizations.settings,
      subscription: organizations.subscription,
      plan: organizations.plan,
      archivedAt: organizations.archivedAt,
      ownerId: organizations.ownerId,
    })
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) {
    return null;
  }

  const orgSettings = (org.settings as Record<string, unknown>) ?? {};
  const revenueProspectId =
    typeof orgSettings.revenueProspectId === "string" ? orgSettings.revenueProspectId : null;

  const subscription = (org.subscription as OrganizationSubscription) ?? {};
  const subscriptionStatus = subscription.dodoStatus || subscription.status || "pending";
  const subscriptionTier = subscription.tier || org.plan || "workspace";

  let onboardingStatus = "not_started";

  const [latestLink] = await dbInstance
    .select({ status: onboardingLinks.status })
    .from(onboardingLinks)
    .where(eq(onboardingLinks.orgId, org.id))
    .orderBy(desc(onboardingLinks.createdAt))
    .limit(1);

  if (latestLink) {
    if (latestLink.status === "applied") {
      onboardingStatus = "completed";
    } else if (latestLink.status === "submitted") {
      onboardingStatus = "submitted";
    } else if (latestLink.status === "pending") {
      onboardingStatus = "pending";
    } else {
      onboardingStatus = latestLink.status;
    }
  } else if (org.ownerId) {
    const [owner] = await dbInstance
      .select({ onboardingCompletedAt: users.onboardingCompletedAt })
      .from(users)
      .where(eq(users.id, org.ownerId))
      .limit(1);

    if (owner?.onboardingCompletedAt) {
      onboardingStatus = "completed";
    }
  }

  return {
    ok: true,
    organizationId: org.id,
    revenueProspectId,
    slug: org.slug,
    subscriptionStatus,
    subscriptionTier,
    onboardingStatus,
    archivedAt: org.archivedAt ? org.archivedAt.toISOString() : null,
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ organizationId: string }> }
) {
  if (!isAuthorizedS2SRequest(request)) {
    return unauthorizedS2SResponse();
  }

  const { organizationId } = await params;
  const trimmedId = organizationId?.trim();
  if (!trimmedId) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "ORGANIZATION_NOT_FOUND",
          message: "Organization not found",
        },
      },
      { status: 404 }
    );
  }

  try {
    const result = await resolveCommercialStatus(trimmedId);
    if (!result) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "ORGANIZATION_NOT_FOUND",
            message: "Organization not found",
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[commercial/status] status resolution failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INTERNAL_ERROR",
          message: error instanceof Error ? error.message : "Failed to retrieve status",
        },
      },
      { status: 500 }
    );
  }
}
