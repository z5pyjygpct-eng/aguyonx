import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albMeetings, albRecaps } from "@/lib/albemarle-v4";
import { CityMeetingSearch } from "@/components/site/city-meeting-search";
import { pageDesc } from "@/lib/page-meta";

const DATA = albMeetings("albemarle-bos");
void albMeetings; void albRecaps;
export const Route = createFileRoute("/dashboards/albemarle/bos/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "Albemarle BOS Find the Moment · A Guy on X" }, ...pageDesc("Search Albemarle BOS meeting videos and jump to the moment a topic came up.", "Albemarle BOS Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["albemarle-bos"]} meetings={DATA} search={<CityMeetingSearch venues={["albemarle-bos"]} />} page={page} onPage={onPage} />
    </SiteShell>
  );
}
