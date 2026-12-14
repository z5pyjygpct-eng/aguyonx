import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { MANASSAS_SCHOOLS_BUDGET_PAGE } from "@/lib/budget-pages/manassas-schools";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/manassas/schools/budget")({
  head: () => ({ meta: [{ title: "MCPS Budget & Finance · A Guy on X" }, ...pageDesc("MCPS budget and finance: budget documents and official links.", "MCPS Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={MANASSAS_SCHOOLS_BUDGET_PAGE} />,
});
