import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/site/budget-page";
import { FAIRFAX_CITY_COUNCIL_BUDGET_PAGE } from "@/lib/budget-pages/fairfax-city-council";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/fairfax-city/council/budget")({
  head: () => ({ meta: [{ title: "City of Fairfax Council Budget & Finance · A Guy on X" }, ...pageDesc("City of Fairfax Council budget and finance: budget documents and official links.", "City of Fairfax Council Budget & Finance"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <BudgetPage data={FAIRFAX_CITY_COUNCIL_BUDGET_PAGE} />,
});
