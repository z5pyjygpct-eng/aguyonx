import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { RecapsV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albMeetings, albRecaps } from "@/lib/albemarle-v4";
import { pageDesc } from "@/lib/page-meta";


const DATA = albRecaps("albemarle-schools");
void albMeetings; void albRecaps;
export const Route = createFileRoute("/dashboards/albemarle/schools/recaps")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "ACPS Meeting Recaps · A Guy on X" }, ...pageDesc("Date-first recaps of ACPS meetings, from the meeting video and official records.", "ACPS Meeting Recaps")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <RecapsV4Page venue={V4_VENUES["albemarle-schools"]} recaps={DATA} page={page} onPage={onPage} />
    </SiteShell>
  );
}
