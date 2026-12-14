import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-city/council/members")({
  head: () => ({ meta: [{ title: "City of Fairfax Council Members · A Guy on X" }, ...pageDesc("City of Fairfax Council members on aguyonx.com. This section is coming soon.", "City of Fairfax Council Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-city-council"]} kicker="Members" /></SiteShell>,
});
