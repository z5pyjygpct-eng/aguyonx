import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { ALBEMARLE_SCHOOLS_BUDGET_PAGE } from "@/lib/budget-pages/albemarle-schools";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/albemarle/schools/budget")({
  head: () => ({ meta: [{ title: "ACPS Budget & Finance · A Guy on X" }, ...pageDesc("ACPS budget and finance: budget documents and official links.", "ACPS Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={ALBEMARLE_SCHOOLS_BUDGET_PAGE} />,
});
