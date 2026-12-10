import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { RecapsV4Page } from "@/components/site/venue-v4";
import { V4_VENUES } from "@/lib/v4-venues";
import { albRecaps } from "@/lib/albemarle-v4";
import { pageDesc } from "@/lib/page-meta";

const DATA = albRecaps("pwc-bos");
export const Route = createFileRoute("/dashboards/prince-william/bos/recaps")({
  validateSearch: (s: Record<string, unknown>) => ({ page: Math.max(1, Number(s.page) || 1) }),
  head: () => ({ meta: [{ title: "Prince William BOCS Meeting Recaps · A Guy on X" }, ...pageDesc("Date-first recaps of Prince William BOCS meetings, from the meeting video and official records.", "Prince William BOCS Meeting Recaps")] }),
  component: Page,
});

function Page() {
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const onPage = (p: number) => navigate({ search: { page: p } });
  return (
    <SiteShell>
      <RecapsV4Page venue={V4_VENUES["pwc-bos"]} recaps={DATA} page={page} onPage={onPage} />
    </SiteShell>
  );
}
