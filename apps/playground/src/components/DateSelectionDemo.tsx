import {
  DatePicker,
  DatePickerInput,
  type DateMarker,
  type DatePickerProps,
  type DateRange,
  type DateTimeFormats,
} from "@hackert-ui/dates";
import { useState } from "react";

const MARKERS: readonly DateMarker[] = [
  { date: "2026-12-16", label: "Release" },
  { date: "2026-12-20", color: "#e11d48", label: "Team celebration" },
];

interface Props {
  readonly type: "default" | "multiple" | "range";
  readonly input?: boolean;
  readonly allowDeselect: boolean;
  readonly disabled: boolean;
  readonly fullWidth: boolean;
  readonly markers: boolean;
  readonly bounded: boolean;
  readonly clearable?: boolean;
  readonly valueFormat?: DateTimeFormats;
}

export function DateSelectionDemo({
  input,
  type,
  allowDeselect,
  disabled,
  fullWidth,
  markers,
  bounded,
  clearable,
  valueFormat,
}: Props) {
  const [single, setSingle] = useState<string | null>("2026-12-16");
  const [multiple, setMultiple] = useState<string[]>(["2026-12-16", "2026-12-20"]);
  const [range, setRange] = useState<DateRange>(["2026-12-16", "2026-12-20"]);
  const selection: DatePickerProps =
    type === "multiple"
      ? { type, value: multiple, onChange: setMultiple }
      : type === "range"
        ? { type, value: range, onChange: setRange }
        : { value: single, onChange: setSingle, allowDeselect };
  const props = {
    ...selection,
    disabled,
    fullWidth,
    markers: markers ? MARKERS : undefined,
    minDate: bounded ? "2026-12-10" : undefined,
    maxDate: bounded ? "2026-12-24" : undefined,
  };
  return (
    <div className="w-full space-y-4">
      {input ? (
        <DatePickerInput
          {...props}
          label="Choose dates"
          placeholder="Pick a date"
          clearable={clearable}
          valueFormat={valueFormat}
          description="Dates are stored independently of their display format."
        />
      ) : (
        <DatePicker {...props} />
      )}
      <p className="text-xs text-neutral-500 break-all">
        Value:{" "}
        <code>
          {JSON.stringify(type === "multiple" ? multiple : type === "range" ? range : single)}
        </code>
      </p>
    </div>
  );
}
