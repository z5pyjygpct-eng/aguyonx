import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-county/bos/members")({
  head: () => ({ meta: [{ title: "Fairfax County BOS Members · A Guy on X" }, ...pageDesc("Fairfax County BOS members on aguyonx.com. This section is coming soon.", "Fairfax County BOS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-county-bos"]} kicker="Members" label="In-Process" /></SiteShell>,
});
