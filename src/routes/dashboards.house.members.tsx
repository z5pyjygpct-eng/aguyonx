import { createFileRoute } from "@tanstack/react-router";
import { GaMembersLive } from "@/components/site/ga-members-live";
import { GA_PREVIEW_ROBOTS } from "@/lib/ga-dashboard";
import { pageDesc } from "@/lib/page-meta";

export const Route = createFileRoute("/dashboards/house/members")({
  head: () => ({ meta: [{ title: "House of Delegates Members · A Guy on X" }, ...pageDesc("Who serves on the House of Delegates, with official links.", "House of Delegates Members"), ...GA_PREVIEW_ROBOTS] }),
  component: () => <GaMembersLive slug="house-members" />,
});
