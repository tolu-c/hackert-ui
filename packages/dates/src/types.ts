import type { CSSProperties, ReactNode } from "react";

export enum DateTimeFormats {
  DisplayWithTime = "MMM D, YYYY [at] h:mm A",
  Day = "dddd",
  ShortDay = "ddd",
  MonthDay = "MMMM D",
  ShortMonthDay = "MMM D",
  DayMonth = "D MMM",
  MonthDayYear = "MMM D YYYY",
  DayYear = "D, YYYY",
  YearMonthDay = "YYYY-MM-DD",
  DayMonthYear = "D MMM YYYY",
  DayMonthYearDashed = "DD-MM-YYYY",
  FullDateWithMonth = "DD MMMM, YYYY",
  DayDateMonth = "ddd, DD MMM",
  DayDateMonthYear = "ddd, DD MMM YYYY",
  FullMonthDayYear = "MMMM D, YYYY",
  DayMonthDate = "ddd, MMM DD",
  Time = "hh:mm A",
}

export interface DateMarker {
  readonly date: string;
  readonly color?: string | undefined;
  readonly label?: string | undefined;
}

export interface CalendarProps {
  readonly minDate?: string | undefined;
  readonly maxDate?: string | undefined;
  readonly markers?: readonly DateMarker[] | undefined;
  readonly disabled?: boolean | undefined;
  readonly fullWidth?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly "aria-label"?: string | undefined;
}

export type DatePickerType = "default" | "multiple" | "range";
export type DateRange = [string | null, string | null];

interface Selection<V> {
  readonly value?: V | undefined;
  readonly defaultValue?: V | undefined;
  readonly onChange?: ((value: V) => void) | undefined;
}

export type DatePickerProps = CalendarProps &
  (
    | (Selection<string | null> & {
        readonly type?: "default" | undefined;
        readonly allowDeselect?: boolean | undefined;
      })
    | (Selection<string[]> & { readonly type: "multiple" })
    | (Selection<DateRange> & { readonly type: "range" })
  );

export interface DateFieldProps {
  readonly label?: ReactNode;
  readonly placeholder?: string | undefined;
  readonly valueFormat?: DateTimeFormats | undefined;
  readonly clearable?: boolean | undefined;
  readonly id?: string | undefined;
  readonly name?: string | undefined;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly "aria-label"?: string | undefined;
}

export type DatePickerInputProps = DatePickerProps & DateFieldProps;
export interface DateTimePickerProps
  extends CalendarProps, DateFieldProps, Selection<string | null> {}
