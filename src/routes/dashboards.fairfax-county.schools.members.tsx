import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-county/schools/members")({
  head: () => ({ meta: [{ title: "FCPS Members · A Guy on X" }, ...pageDesc("FCPS members on aguyonx.com. This section is coming soon.", "FCPS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-county-schools"]} kicker="Members" label="In-Process" /></SiteShell>,
});
