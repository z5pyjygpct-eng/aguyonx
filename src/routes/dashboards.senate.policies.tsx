import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/senate/policies")({
  head: () => ({ meta: [{ title: "State Senate Policies · A Guy on X" }, ...pageDesc("State Senate policies on aguyonx.com. This section is coming soon.", "State Senate Policies")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["va-senate"]} kicker="Policies" /></SiteShell>,
});
