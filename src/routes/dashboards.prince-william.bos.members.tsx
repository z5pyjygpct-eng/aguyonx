import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/prince-william/bos/members")({
  head: () => ({ meta: [{ title: "Prince William BOCS Members · A Guy on X" }, ...pageDesc("Prince William BOCS members on aguyonx.com. This section is coming soon.", "Prince William BOCS Members")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["pwc-bos"]} kicker="Members" label="In-Process" /></SiteShell>,
});
