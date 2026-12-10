import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/henrico/schools/policies")({
  head: () => ({ meta: [{ title: "HCPS Policies · A Guy on X" }, ...pageDesc("HCPS policies on aguyonx.com. This section is coming soon.", "HCPS Policies")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["henrico-schools"]} kicker="Policies" label="In-Process" /></SiteShell>,
});
