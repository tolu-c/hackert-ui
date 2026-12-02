import { createFileRoute } from "@tanstack/react-router";
import { SECTIONS } from "@/catalog";
import { SectionLayout } from "@/components/SectionLayout";
export const Route = createFileRoute("/dates")({ component: DatesLayout });
function DatesLayout() {
  return <SectionLayout section={SECTIONS.dates} />;
}
