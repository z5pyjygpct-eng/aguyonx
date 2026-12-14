import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { LCPS_BUDGET_PAGE } from "@/lib/budget-pages/lcps";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/loudoun/schools/budget")({
  head: () => ({ meta: [{ title: "LCPS Budget & Finance · A Guy on X" }, ...pageDesc("LCPS budget and finance: budget documents and official links.", "LCPS Budget & Finance")] }),
  component: () => <BudgetPage data={LCPS_BUDGET_PAGE} />,
});
