import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/senate/budget")({
  head: () => ({ meta: [{ title: "State Senate Budget & Finance · A Guy on X" }, ...pageDesc("State Senate budget and finance on aguyonx.com. This section is coming soon.", "State Senate Budget & Finance")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["va-senate"]} kicker="Budget & Finance" /></SiteShell>,
});
