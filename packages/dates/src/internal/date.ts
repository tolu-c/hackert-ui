import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import { useState } from "react";
import type { DatePickerProps, DatePickerType, DateRange, DateTimeFormats } from "../types";

dayjs.extend(utc);

export type Value = string | null | string[] | DateRange;
export const DATE = "YYYY-MM-DD";
// Treat canonical strings as civil components. UTC arithmetic avoids DST gaps;
// nothing is converted to or from the user's time zone.
export const civil = (value: string) => dayjs.utc(value).locale("en");
export const today = () => dayjs().format(DATE);
export function validDate(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    civil(value).isValid() &&
    civil(value).format(DATE) === value
  );
}
export function validDateTime(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(value) && validDate(value.slice(0, 10));
}
export function inBounds(date: string, min?: string, max?: string): boolean {
  return (!min || date >= min) && (!max || date <= max);
}
export function clamp(date: string, min?: string, max?: string): string {
  return min && date < min ? min : max && date > max ? max : date;
}
export function emptyValue(type: DatePickerType): Value {
  return type === "multiple" ? [] : type === "range" ? [null, null] : null;
}
export function firstDate(value: Value): string | null {
  return Array.isArray(value) ? (value.find((item) => item !== null) ?? null) : value;
}
export function nextSelection(
  type: DatePickerType,
  value: Value,
  date: string,
  allowDeselect = false,
): Value {
  if (type === "multiple") {
    const dates = value as string[];
    return dates.includes(date) ? dates.filter((item) => item !== date) : [...dates, date];
  }
  if (type === "range") {
    const [start, end] = value as DateRange;
    const anchor = start ?? end;
    if (!anchor || (start && end)) return [date, null];
    return date < anchor ? [date, anchor] : [anchor, date];
  }
  return allowDeselect && value === date ? null : date;
}
export function useSelection(props: DatePickerProps) {
  const type = props.type ?? "default";
  const [internal, setInternal] = useState(() => ({
    type,
    value: props.defaultValue ?? emptyValue(type),
  }));
  const value =
    props.value !== undefined
      ? props.value
      : internal.type === type
        ? internal.value
        : emptyValue(type);
  function change(next: Value) {
    if (props.value === undefined) setInternal({ type, value: next });
    // The public discriminated union guarantees the callback matches this mode.
    (props.onChange as ((value: Value) => void) | undefined)?.(next);
  }
  return { type, value, change };
}
export function formatValue(value: Value, type: DatePickerType, format: DateTimeFormats): string {
  const formatDate = (date: string | null) => (date ? civil(date).format(format) : "");
  if (!Array.isArray(value)) return formatDate(value);
  if (value.every((date) => date === null)) return "";
  return value.map(formatDate).join(type === "range" ? " – " : ", ");
}
