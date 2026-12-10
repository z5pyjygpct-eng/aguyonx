import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/shell";
import { ChamberPage, parseChamberSearch } from "@/components/site/elections-2027-chamber";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/2027/senate")({
  validateSearch: parseChamberSearch,
  head: () => ({ meta: [{ title: "Senate · 2027 Election Dashboard · A Guy on X" }, ...pageDesc("2027 Senate of Virginia races by district: who holds each seat and who has filed or announced.", "Senate · 2027 Election Dashboard"), { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteShell>
      <ChamberPage
        office="senate"
        s={s}
        onSeat={(id) => navigate({ search: (p) => ({ ...p, seat: id }), replace: true, resetScroll: false })}
        onCounty={(id) => navigate({ search: (p) => ({ ...p, county: id }), replace: true, resetScroll: false })}
      />
    </SiteShell>
  );
}
