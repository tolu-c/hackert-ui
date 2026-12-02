import { DateTimePicker, DateTimeFormats } from "@hackert-ui/dates";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { pageHead } from "@/catalog";
import { Demo } from "@/components/Demo";
import { PageHeader } from "@/components/PageHeader";
import { UsageHeading } from "@/components/UsageHeading";
import { Configurator } from "@/configurator/Configurator";
import { defineControls } from "@/configurator/controls";
import { pickControls, searchOptionsFor } from "@/configurator/search";
import { toJsx, toSnippet } from "@/configurator/to-jsx";

const CONTROLS = defineControls([
  {
    kind: "select",
    prop: "format",
    label: "Display format",
    options: Object.keys(DateTimeFormats) as (keyof typeof DateTimeFormats)[],
    defaultValue: "DisplayWithTime",
  },
  { kind: "switch", prop: "clearable", label: "Clearable", defaultValue: true },
  {
    kind: "switch",
    prop: "bounded",
    label: "Limit to December 16, 09:00–17:30",
    defaultValue: false,
  },
  { kind: "switch", prop: "fullWidth", label: "Full width", defaultValue: false },
  { kind: "switch", prop: "disabled", label: "Disabled", defaultValue: false },
]);
const IMPORT = 'import { DateTimePicker, DateTimeFormats } from "@hackert-ui/dates";';
export const Route = createFileRoute("/dates/date-time-picker")({
  head: () => pageHead("/dates/date-time-picker"),
  ...searchOptionsFor(CONTROLS),
  component: DateTimePickerPage,
});
function DateTimePickerPage() {
  const values = Route.useSearch({ select: (search) => pickControls(CONTROLS, search) });
  const navigate = Route.useNavigate();
  const [value, setValue] = useState<string | null>("2026-12-16T13:30");
  const { format, bounded, ...props } = values;
  const bounds: Record<string, string> = bounded
    ? { minDate: "2026-12-16T09:00", maxDate: "2026-12-16T17:30" }
    : {};
  return (
    <div>
      <PageHeader to="/dates/date-time-picker" importLine={IMPORT} />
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
            "DateTimePicker",
            { ...props, ...bounds, label: "Appointment" },
            { disabled: false, fullWidth: false },
          ).replace(" />", ` valueFormat={DateTimeFormats.${format}} />`),
        )}
      >
        <div className="w-full space-y-4">
          <DateTimePicker
            {...props}
            {...bounds}
            value={value}
            onChange={setValue}
            valueFormat={DateTimeFormats[format]}
            label="Appointment"
            placeholder="Pick date and time"
          />
          <p className="text-xs text-neutral-500 break-all">
            Value: <code>{JSON.stringify(value)}</code>
          </p>
        </div>
      </Configurator>
      <Demo
        title="Apply or cancel"
        description="Choose a date and edit the 24-hour controls. Apply commits the draft. Escape, Tab out or an outside click cancels edits. A newly chosen date begins at 00:00; changing an existing date keeps its time."
        source={'<DateTimePicker label="Start time" placeholder="Pick date and time" clearable />'}
      >
        <DateTimePicker label="Start time" placeholder="Pick date and time" clearable />
      </Demo>
      <Demo
        title="Inclusive local bounds"
        description="Apply is available only within the complete date-time bounds, including their exact minute. These are local strings with no timezone conversion."
        source={
          '<DateTimePicker label="Office visit" minDate="2026-12-16T09:00" maxDate="2026-12-16T17:30" />'
        }
      >
        <DateTimePicker
          label="Office visit"
          minDate="2026-12-16T09:00"
          maxDate="2026-12-16T17:30"
        />
      </Demo>
    </div>
  );
}
