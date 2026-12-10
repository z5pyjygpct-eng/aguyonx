import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/prince-william/schools/members")({
  head: () => ({ meta: [{ title: "PWCS Members · A Guy on X" }, ...pageDesc("PWCS members on aguyonx.com. This section is coming soon.", "PWCS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["pwc-schools"]} kicker="Members" label="In-Process" /></SiteShell>,
});
