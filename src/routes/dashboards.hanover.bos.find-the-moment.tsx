import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { ccMeetings } from "@/lib/civicclerk-v4";
import { CityMeetingSearch } from "@/components/site/city-meeting-search";
import { pageDesc } from "@/lib/page-meta";

const DATA = ccMeetings("hanover-bos");
export const Route = createFileRoute("/dashboards/hanover/bos/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "Hanover BOS Find the Moment · A Guy on X" }, ...pageDesc("Search Hanover BOS meeting videos and jump to the moment a topic came up.", "Hanover BOS Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["hanover-bos"]} meetings={DATA} search={<CityMeetingSearch venues={["hanover-bos"]} />} page={page} onPage={onPage} />
    </SiteShell>
  );
}
