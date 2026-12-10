import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-city/schools/members")({
  head: () => ({ meta: [{ title: "Fairfax City Schools Members · A Guy on X" }, ...pageDesc("Fairfax City Schools members on aguyonx.com. This section is coming soon.", "Fairfax City Schools Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-city-schools"]} kicker="Members" /></SiteShell>,
});
