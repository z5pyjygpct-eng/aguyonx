import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/chesterfield/bos/budget")({
  head: () => ({ meta: [{ title: "Chesterfield BOS Budget & Finance · A Guy on X" }, ...pageDesc("Chesterfield BOS budget and finance on aguyonx.com. This section is coming soon.", "Chesterfield BOS Budget & Finance")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["chesterfield-bos"]} kicker="Budget & Finance" label="In-Process" /></SiteShell>,
});
