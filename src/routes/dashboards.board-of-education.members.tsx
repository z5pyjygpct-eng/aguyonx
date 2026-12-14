import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/board-of-education/members")({
  head: () => ({ meta: [{ title: "Board of Education Members · A Guy on X" }, ...pageDesc("Board of Education members on aguyonx.com. This section is coming soon.", "Board of Education Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["va-boe"]} kicker="Members" /></SiteShell>,
});
