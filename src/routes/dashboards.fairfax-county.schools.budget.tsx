import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-county/schools/budget")({
  head: () => ({ meta: [{ title: "FCPS Budget & Finance · A Guy on X" }, ...pageDesc("FCPS budget and finance on aguyonx.com. This section is coming soon.", "FCPS Budget & Finance")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-county-schools"]} kicker="Budget & Finance" label="In-Process" /></SiteShell>,
});
