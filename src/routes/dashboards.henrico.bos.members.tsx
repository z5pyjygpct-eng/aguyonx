import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/henrico/bos/members")({
  head: () => ({ meta: [{ title: "Henrico BOS Members · A Guy on X" }, ...pageDesc("Henrico BOS members on aguyonx.com. This section is coming soon.", "Henrico BOS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["henrico-bos"]} kicker="Members" label="In-Process" /></SiteShell>,
});
