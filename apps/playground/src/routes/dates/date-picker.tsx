import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/catalog";
import { DateSelectionDemo } from "@/components/DateSelectionDemo";
import { Demo } from "@/components/Demo";
import { PageHeader } from "@/components/PageHeader";
import { UsageHeading } from "@/components/UsageHeading";
import { Configurator } from "@/configurator/Configurator";
import { defineControls } from "@/configurator/controls";
import { pickControls, searchOptionsFor } from "@/configurator/search";
import { toJsx, toSnippet } from "@/configurator/to-jsx";
import { DatePicker } from "@hackert-ui/dates";

const CONTROLS = defineControls([
  {
    kind: "select",
    prop: "type",
    label: "Selection",
    options: ["default", "multiple", "range"],
    defaultValue: "default",
  },
  { kind: "switch", prop: "allowDeselect", label: "Allow deselect (single)", defaultValue: true },
  { kind: "switch", prop: "markers", label: "Show markers", defaultValue: true },
  { kind: "switch", prop: "bounded", label: "Limit to December 10–24", defaultValue: false },
  { kind: "switch", prop: "fullWidth", label: "Full width", defaultValue: false },
  { kind: "switch", prop: "disabled", label: "Disabled", defaultValue: false },
]);
const IMPORT = 'import { DatePicker } from "@hackert-ui/dates";';
export const Route = createFileRoute("/dates/date-picker")({
  head: () => pageHead("/dates/date-picker"),
  ...searchOptionsFor(CONTROLS),
  component: DatePickerPage,
});
function DatePickerPage() {
  const values = Route.useSearch({ select: (search) => pickControls(CONTROLS, search) });
  const navigate = Route.useNavigate();
  const { markers, bounded, allowDeselect, ...props } = values;
  return (
    <div>
      <PageHeader to="/dates/date-picker" importLine={IMPORT} />
      <UsageHeading />
      <Configurator
        controls={CONTROLS}
        values={values}
        onChange={(patch) =>
          navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false })
        }
        code={toSnippet(
          IMPORT,
          toJsx(
            "DatePicker",
            { ...props, ...(bounded ? { minDate: "2026-12-10", maxDate: "2026-12-24" } : {}) },
            { type: "default", allowDeselect: false, disabled: false, fullWidth: false },
          ).replace(
            " />",
            `${props.type === "default" && allowDeselect ? " allowDeselect" : ""}${markers ? ' markers={[{ date: "2026-12-16", label: "Release" }]}' : ""} />`,
          ),
        )}
      >
        <DateSelectionDemo {...values} />
      </Configurator>
      <Demo
        title="Ranges, including one day"
        description="The first click starts an incomplete range. The second orders its endpoints; choosing the same date completes a one-day range. Another click starts a new range."
        source={'<DatePicker type="range" defaultValue={["2026-12-16", null]} />'}
      >
        <DatePicker type="range" defaultValue={["2026-12-16", null]} />
      </Demo>
      <Demo
        title="Keyboard and bounds"
        description="Use arrows to move by day or week, Home/End within the week, and PageUp/PageDown by month. Enter or Space selects. Both bounds are included."
        source={'<DatePicker minDate="2026-12-10" maxDate="2026-12-24" />'}
      >
        <DatePicker minDate="2026-12-10" maxDate="2026-12-24" />
      </Demo>
    </div>
  );
}
