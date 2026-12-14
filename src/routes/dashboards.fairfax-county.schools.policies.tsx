import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ComingSoonV4 } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-county/schools/policies")({
  head: () => ({ meta: [{ title: "FCPS Policies · A Guy on X" }, ...pageDesc("FCPS policies on aguyonx.com. This section is coming soon.", "FCPS Policies")] }),
  component: () => <SiteShell><ComingSoonV4 venue={V4_VENUES["fairfax-county-schools"]} kicker="Policies" label="In-Process" /></SiteShell>,
});
