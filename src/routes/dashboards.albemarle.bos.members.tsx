import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/albemarle/bos/members")({
  head: () => ({ meta: [{ title: "Albemarle BOS Members · A Guy on X" }, ...pageDesc("Albemarle BOS members on aguyonx.com. This section is coming soon.", "Albemarle BOS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["albemarle-bos"]} kicker="Members" /></SiteShell>,
});
