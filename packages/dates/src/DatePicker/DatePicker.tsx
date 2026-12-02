import type { DatePickerProps } from "../types";
import { Calendar } from "../internal/Calendar";
import { nextSelection, useSelection } from "../internal/date";

export function DatePicker(props: DatePickerProps) {
  const { type, value, change } = useSelection(props);
  return (
    <Calendar
      {...props}
      type={type}
      value={value}
      onSelect={(date) =>
        change(
          nextSelection(
            type,
            value,
            date,
            props.type !== "multiple" && props.type !== "range" && props.allowDeselect,
          ),
        )
      }
    />
  );
}
