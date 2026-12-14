import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/house/policies")({
  head: () => ({ meta: [{ title: "House of Delegates Policies · A Guy on X" }, ...pageDesc("House of Delegates policies on aguyonx.com. This section is coming soon.", "House of Delegates Policies")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["va-house"]} kicker="Policies" /></SiteShell>,
});
