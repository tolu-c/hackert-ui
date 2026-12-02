import { useState } from "react";
import { DateTimeFormats, type DatePickerInputProps } from "../types";
import { Calendar } from "../internal/Calendar";
import { DateField } from "../internal/DateField";
import { emptyValue, formatValue, nextSelection, useSelection } from "../internal/date";

export function DatePickerInput(props: DatePickerInputProps) {
  const { type, value, change } = useSelection(props);
  const [opened, setOpened] = useState(false);
  const stored = (Array.isArray(value) ? value : [value]).filter(
    (item): item is string => item !== null,
  );
  return (
    <DateField
      {...props}
      display={formatValue(value, type, props.valueFormat ?? DateTimeFormats.FullMonthDayYear)}
      stored={stored}
      opened={opened}
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
      onClear={() => change(emptyValue(type))}
    >
      <Calendar
        {...props}
        className={undefined}
        style={undefined}
        type={type}
        value={value}
        onSelect={(date) => {
          const next = nextSelection(
            type,
            value,
            date,
            props.type !== "multiple" && props.type !== "range" && props.allowDeselect,
          );
          change(next);
          if (
            type === "default" ||
            (type === "range" && Array.isArray(next) && next[0] && next[1])
          ) {
            setOpened(false);
          }
        }}
      />
    </DateField>
  );
}
