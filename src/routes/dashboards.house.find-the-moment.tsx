import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { FtmV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { HOUSE_V4_MEETINGS } from "@/lib/ga-v4";
import { HouseMeetingSearch } from "@/components/site/house-meeting-search";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/house/find-the-moment")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1), ...(typeof s.q === "string" && s.q ? { q: s.q } : {}) } as { page: number; q?: string }),
  head: () => ({ meta: [{ title: "House of Delegates Find the Moment · A Guy on X" }, ...pageDesc("Search House of Delegates meeting videos and jump to the moment a topic came up.", "House of Delegates Find the Moment")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteShell>
      <FtmV4Page venue={V4_VENUES["va-house"]} meetings={HOUSE_V4_MEETINGS} search={<HouseMeetingSearch />} page={page} onPage={(p: number) => navigate({ search: { page: p } })} />
    </SiteShell>
  );
}
