import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { ALBEMARLE_BOS_BUDGET_PAGE } from "@/lib/budget-pages/albemarle-bos";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/albemarle/bos/budget")({
  head: () => ({ meta: [{ title: "Albemarle BOS Budget & Finance · A Guy on X" }, ...pageDesc("Albemarle BOS budget and finance: budget documents and official links.", "Albemarle BOS Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={ALBEMARLE_BOS_BUDGET_PAGE} />,
});
