import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { MANASSAS_COUNCIL_BUDGET_PAGE } from "@/lib/budget-pages/manassas-council";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/manassas/council/budget")({
  head: () => ({ meta: [{ title: "Manassas City Council Budget & Finance · A Guy on X" }, ...pageDesc("Manassas City Council budget and finance: budget documents and official links.", "Manassas City Council Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={MANASSAS_COUNCIL_BUDGET_PAGE} />,
});
