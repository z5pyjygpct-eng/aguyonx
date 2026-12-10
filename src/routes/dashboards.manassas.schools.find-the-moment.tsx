import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albMeetings, albRecaps } from "@/lib/albemarle-v4";
import { CityMeetingSearch } from "@/components/site/city-meeting-search";
import { pageDesc } from "@/lib/page-meta";

const DATA = albMeetings("manassas-schools");
void albMeetings; void albRecaps;
export const Route = createFileRoute("/dashboards/manassas/schools/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "MCPS Find the Moment · A Guy on X" }, ...pageDesc("Search MCPS meeting videos and jump to the moment a topic came up.", "MCPS Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["manassas-schools"]} meetings={DATA} search={<CityMeetingSearch venues={["manassas-schools"]} />} page={page} onPage={onPage} />
    </SiteShell>
  );
}
