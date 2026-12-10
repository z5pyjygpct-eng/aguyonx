import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { RecapsV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { SENATE_V4_RECAPS } from "@/lib/ga-v4";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/senate/recaps")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "State Senate Recaps · A Guy on X" }, ...pageDesc("Date-first recaps of State Senate meetings, from the meeting video and official records.", "State Senate Recaps")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteShell>
      <RecapsV4Page venue={V4_VENUES["va-senate"]} recaps={SENATE_V4_RECAPS} page={page} onPage={(p: number) => navigate({ search: { page: p } })} />
    </SiteShell>
  );
}
