import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albMeetings, albRecaps } from "@/lib/albemarle-v4";
import { CityMeetingSearch } from "@/components/site/city-meeting-search";
import { pageDesc } from "@/lib/page-meta";

const DATA = albMeetings("albemarle-schools");
void albMeetings; void albRecaps;
export const Route = createFileRoute("/dashboards/albemarle/schools/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "ACPS Find the Moment · A Guy on X" }, ...pageDesc("Search ACPS meeting videos and jump to the moment a topic came up.", "ACPS Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["albemarle-schools"]} meetings={DATA} search={<CityMeetingSearch venues={["albemarle-schools"]} />} page={page} onPage={onPage} />
    </SiteShell>
  );
}
