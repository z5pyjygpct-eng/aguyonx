import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albMeetings, albRecaps } from "@/lib/albemarle-v4";
import { CityMeetingSearch } from "@/components/site/city-meeting-search";
import { pageDesc } from "@/lib/page-meta";

const DATA = albMeetings("fairfax-city-council");
void albMeetings; void albRecaps;
export const Route = createFileRoute("/dashboards/fairfax-city/council/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "City of Fairfax Council Find the Moment · A Guy on X" }, ...pageDesc("Search City of Fairfax Council meeting videos and jump to the moment a topic came up.", "City of Fairfax Council Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["fairfax-city-council"]} meetings={DATA} search={<CityMeetingSearch venues={["fairfax-city-council"]} />} page={page} onPage={onPage} />
    </SiteShell>
  );
}
