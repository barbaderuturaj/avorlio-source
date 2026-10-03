CREATE UNIQUE INDEX IF NOT EXISTS "organizations_revenue_prospect_id_uidx"
ON "organizations" (((settings->>'revenueProspectId')::text))
WHERE (settings->>'revenueProspectId') IS NOT NULL;
