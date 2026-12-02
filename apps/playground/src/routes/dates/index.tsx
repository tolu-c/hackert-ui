import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/dates/")({
  beforeLoad: () => {
    throw redirect({ to: "/dates/date-picker", replace: true });
  },
});
