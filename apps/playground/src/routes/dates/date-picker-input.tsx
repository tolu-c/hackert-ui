import { DatePickerInput, DateTimeFormats } from "@hackert-ui/dates";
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

const CONTROLS = defineControls([
  {
    kind: "select",
    prop: "type",
    label: "Selection",
    options: ["default", "multiple", "range"],
    defaultValue: "default",
  },
  {
    kind: "select",
    prop: "format",
    label: "Display format",
    options: Object.keys(DateTimeFormats) as (keyof typeof DateTimeFormats)[],
    defaultValue: "FullMonthDayYear",
  },
  { kind: "switch", prop: "clearable", label: "Clearable", defaultValue: true },
  { kind: "switch", prop: "allowDeselect", label: "Allow deselect (single)", defaultValue: true },
  { kind: "switch", prop: "markers", label: "Show markers", defaultValue: true },
  { kind: "switch", prop: "bounded", label: "Limit to December 10–24", defaultValue: false },
  { kind: "switch", prop: "fullWidth", label: "Full width", defaultValue: false },
  { kind: "switch", prop: "disabled", label: "Disabled", defaultValue: false },
]);
const IMPORT = 'import { DatePickerInput, DateTimeFormats } from "@hackert-ui/dates";';
export const Route = createFileRoute("/dates/date-picker-input")({
  head: () => pageHead("/dates/date-picker-input"),
  ...searchOptionsFor(CONTROLS),
  component: DatePickerInputPage,
});
function DatePickerInputPage() {
  const values = Route.useSearch({ select: (search) => pickControls(CONTROLS, search) });
  const navigate = Route.useNavigate();
  const { format, markers, bounded, allowDeselect, ...props } = values;
  return (
    <div>
      <PageHeader to="/dates/date-picker-input" importLine={IMPORT} />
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
            "DatePickerInput",
            {
              ...props,
              label: "Choose dates",
              ...(bounded ? { minDate: "2026-12-10", maxDate: "2026-12-24" } : {}),
            },
            { type: "default", allowDeselect: false, disabled: false, fullWidth: false },
          ).replace(
            " />",
            ` valueFormat={DateTimeFormats.${format}}${props.type === "default" && allowDeselect ? " allowDeselect" : ""}${markers ? ' markers={[{ date: "2026-12-16", label: "Release" }]}' : ""} />`,
          ),
        )}
      >
        <DateSelectionDemo {...values} input valueFormat={DateTimeFormats[format]} />
      </Configurator>
      <Demo
        title="Descriptions and errors"
        description="Label, description and error are connected to the display field. The submitted value remains a canonical date string."
        source={
          '<DatePickerInput label="Delivery date" description="Choose a delivery day" error="A date is required" name="deliveryDate" />'
        }
      >
        <DatePickerInput
          label="Delivery date"
          description="Choose a delivery day"
          error="A date is required"
          name="deliveryDate"
          placeholder="Pick a date"
        />
      </Demo>
      <Demo
        title="DateInput compatibility"
        description="DateInput is a deprecated alias of DatePickerInput, with identical props. DateInputProps is an alias of DatePickerInputProps. Use DatePickerInput for new code."
        source={
          '// Replace DateInput with DatePickerInput\nimport { DatePickerInput } from "@hackert-ui/dates";'
        }
      >
        <DatePickerInput label="Date" defaultValue="2026-12-16" clearable />
      </Demo>
      <Demo
        title="DateTimeFormats"
        description="Every format uses Day.js tokens. Display formats never change canonical stored values. Format each multiple date or range endpoint independently."
        source={`export enum DateTimeFormats {\n${Object.entries(DateTimeFormats)
          .map(([key, value]) => `  ${key} = '${value}',`)
          .join("\n")}\n}`}
      >
        <div className="grid gap-2 text-sm">
          {Object.entries(DateTimeFormats).map(([key, value]) => (
            <p key={key}>
              <code>{key}</code>: <span className="text-neutral-500">{value}</span>
            </p>
          ))}
        </div>
      </Demo>
    </div>
  );
}
