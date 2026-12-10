import { createFileRoute, redirect } from "@tanstack/react-router";

/** Articles section removed. Old /articles/<slug> links go Home (301) so shared links don't 404. */
export const Route = createFileRoute("/articles/$")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
