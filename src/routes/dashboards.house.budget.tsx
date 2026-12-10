import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/house/budget")({
  head: () => ({ meta: [{ title: "House of Delegates Budget & Finance · A Guy on X" }, ...pageDesc("House of Delegates budget and finance on aguyonx.com. This section is coming soon.", "House of Delegates Budget & Finance")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["va-house"]} kicker="Budget & Finance" /></SiteShell>,
});
