import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { LOUDOUN_BOS_BUDGET_PAGE } from "@/lib/budget-pages/loudoun-bos";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/loudoun/bos/budget")({
  head: () => ({ meta: [{ title: "Loudoun County BOS Budget & Finance · A Guy on X" }, ...pageDesc("Loudoun County BOS budget and finance: budget documents and official links.", "Loudoun County BOS Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={LOUDOUN_BOS_BUDGET_PAGE} />,
});
