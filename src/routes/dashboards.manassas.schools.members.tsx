import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/manassas/schools/members")({
  head: () => ({ meta: [{ title: "MCPS Members · A Guy on X" }, ...pageDesc("MCPS members on aguyonx.com. This section is coming soon.", "MCPS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["manassas-schools"]} kicker="Members" /></SiteShell>,
});
