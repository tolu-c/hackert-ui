import { useState, type KeyboardEvent } from "react";
import { DateTimeFormats, type DateTimePickerProps } from "../types";
import { Calendar } from "../internal/Calendar";
import { DateField } from "../internal/DateField";
import { formatValue, inBounds, validDateTime } from "../internal/date";

export function DateTimePicker(props: DateTimePickerProps) {
  const [internal, setInternal] = useState<string | null>(() => props.defaultValue ?? null);
  const value = props.value === undefined ? internal : props.value;
  const [opened, setOpened] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [hours, setHours] = useState("00");
  const [minutes, setMinutes] = useState("00");
  const draft =
    date && /^\d{1,2}$/.test(hours) && /^\d{1,2}$/.test(minutes)
      ? `${date}T${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`
      : null;
  const canApply = !!draft && validDateTime(draft) && inBounds(draft, props.minDate, props.maxDate);
  function change(next: string | null) {
    if (props.value === undefined) setInternal(next);
    props.onChange?.(next);
  }
  function apply() {
    if (!canApply) return;
    change(draft);
    setOpened(false);
  }
  function onTimeKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    apply();
  }
  return (
    <DateField
      {...props}
      display={formatValue(value, "default", props.valueFormat ?? DateTimeFormats.DisplayWithTime)}
      stored={value ? [value] : []}
      opened={opened}
      onOpen={() => {
        setDate(value?.slice(0, 10) ?? null);
        setHours(value?.slice(11, 13) ?? "00");
        setMinutes(value?.slice(14, 16) ?? "00");
        setOpened(true);
      }}
      onClose={() => setOpened(false)}
      onClear={() => change(null)}
    >
      <Calendar
        {...props}
        className={undefined}
        style={undefined}
        type="default"
        value={date}
        minDate={props.minDate?.slice(0, 10)}
        maxDate={props.maxDate?.slice(0, 10)}
        onSelect={setDate}
      />
      <div className="hui-date-time" role="group" aria-label="Time (24-hour)">
        <label>
          Hours (24-hour)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={23}
            step={1}
            value={hours}
            onKeyDown={onTimeKeyDown}
            onChange={(event) => setHours(event.target.value)}
          />
        </label>
        <span aria-hidden="true">:</span>
        <label>
          Minutes
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            step={1}
            value={minutes}
            onKeyDown={onTimeKeyDown}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </label>
      </div>
      <button type="button" className="hui-date-apply" disabled={!canApply} onClick={apply}>
        Apply
      </button>
    </DateField>
  );
}
