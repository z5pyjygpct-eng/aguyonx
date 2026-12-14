import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/manassas/council/members")({
  head: () => ({ meta: [{ title: "Manassas City Council Members · A Guy on X" }, ...pageDesc("Manassas City Council members on aguyonx.com. This section is coming soon.", "Manassas City Council Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["manassas-council"]} kicker="Members" /></SiteShell>,
});
