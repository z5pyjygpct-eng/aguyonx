import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/henrico/schools/budget")({
  head: () => ({ meta: [{ title: "HCPS Budget & Finance · A Guy on X" }, ...pageDesc("HCPS budget and finance on aguyonx.com. This section is coming soon.", "HCPS Budget & Finance")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["henrico-schools"]} kicker="Budget & Finance" label="In-Process" /></SiteShell>,
});
