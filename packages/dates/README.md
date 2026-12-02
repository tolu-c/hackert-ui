# @hackert-ui/dates

Standalone React 19 date controls using Hackert UI's theme. No form library is required.

```sh
pnpm add @hackert-ui/dates @hackert-ui/core @hackert-ui/utils
```

```tsx
import { useState } from "react";
import {
  DatePicker,
  DatePickerInput,
  DateTimePicker,
  DateTimeFormats,
  type DateRange,
} from "@hackert-ui/dates";

function Example() {
  const [date, setDate] = useState<string | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>([null, null]);
  return (
    <>
      <DatePicker value={date} onChange={setDate} allowDeselect />
      <DatePicker type="multiple" value={dates} onChange={setDates} />
      <DatePicker type="range" value={range} onChange={setRange} />
      <DatePickerInput
        label="Delivery date"
        placeholder="Pick a date"
        value={date}
        onChange={setDate}
        valueFormat={DateTimeFormats.FullMonthDayYear}
        clearable
      />
      <DateTimePicker label="Appointment" clearable />
    </>
  );
}
```

## Values and selection

`DatePicker` and `DatePickerInput` accept a mode-specific `value`, `defaultValue`, and `onChange`:

| `type`              | Value                              | Empty value    |
| ------------------- | ---------------------------------- | -------------- |
| `default` (omitted) | `string \| null`                   | `null`         |
| `multiple`          | `string[]`                         | `[]`           |
| `range`             | `[string \| null, string \| null]` | `[null, null]` |

Values and inclusive `minDate`/`maxDate` bounds are `YYYY-MM-DD` strings. Use `defaultValue` for uncontrolled state. Controlled values are never silently corrected when bounds change.

Single mode supports `allowDeselect`. Multiple mode toggles individual dates. A range emits `[start, null]` after the first click, then ordered endpoints after the second. Same-day ranges are allowed. Clicking after a completed range starts another range.

All controls support `disabled`, `fullWidth`, `className`, `style`, and automatic markers:

```tsx
<DatePicker
  minDate="2026-12-01"
  maxDate="2026-12-31"
  markers={[
    { date: "2026-12-16", label: "Release" },
    { date: "2026-12-20", color: "#e11d48", label: "Celebration" },
  ]}
/>
```

`markers` accepts `readonly DateMarker[]`. Each marker has `date`, optional CSS `color`, and optional `label` announced with the date. Without `color`, indicators use the theme primary color. Several markers may share a date. There is no `renderDay` callback.

## Popup fields

`DatePickerInput` adds `label`, `placeholder`, `valueFormat`, `clearable`, `id`, `name`, `description`, `error`, and `aria-label`. Its read-only field opens a nonmodal dialog positioned with viewport flipping and shifting. Single selections and completed ranges close it; multiple selection stays open. Escape restores focus to the field. Tab moves normally and closes the popup when focus leaves the control; outside interaction dismisses it without stealing focus from the target. Clear resets to the mode's empty value without opening the popup.

The `name` prop submits canonical values through hidden inputs, with repeated names for multiple dates/range endpoints. Disabled controls do not submit. Supply `label` or `aria-label` to name the display field.

`DateInput` and `DateInputProps` remain deprecated aliases of `DatePickerInput` and `DatePickerInputProps`.

## Local date and time

`DateTimePicker` accepts one `string | null`, stored as `YYYY-MM-DDTHH:mm`. Its `minDate` and `maxDate` use the same minute-level local representation. No timezone conversion takes place, including around daylight-saving transitions.

Opening copies the current value into a draft. Selecting the first date defaults to `00:00`; changing an existing date preserves the time. The labeled hours and minutes controls use a 24-hour clock. Apply commits only a complete draft within the inclusive bounds. Escape, focus leaving the control, or outside interaction discards unapplied edits. Reopening starts from the committed value. Seconds, timezone selection, ranges, and multiple values are excluded.

## Display formats

`valueFormat` accepts only `DateTimeFormats`. Its values use [Day.js format tokens](https://day.js.org/docs/en/display/format). Stored values do not change when the display format changes. Multiple dates are formatted separately and joined with commas; range endpoints use an en dash, including incomplete ranges.

The date-input default is `FullMonthDayYear`; the date-time default is `DisplayWithTime`.

```ts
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
```

## Keyboard and theme

During server rendering, calendars with a selected date or bounds render their seeded month. An empty, unbounded calendar reserves space until hydration can determine the client's local day. The today indicator is added on the client to avoid timezone-dependent hydration differences.

Labels are English and weeks start Monday. Month and year selectors and previous/next buttons respect inclusive bounds. Arrow keys move by day/week, Home/End move within a week, PageUp/PageDown move by month, and Enter/Space select. The day grid has one roving tab stop and full-date accessible names. Today, selection, range interiors, and markers have distinct treatments.

Wrap in `AppProvider` to customize primary colors, radius, spacing, and font. Components also work with the default theme. Dark mode follows the page's CSS `color-scheme`; consumer utilities can override styles in the components cascade layer.

Day.js and Floating UI are runtime dependencies. `core`, `utils`, React 19 and React DOM 19 are peers. General date utilities and form adapters are left to consuming applications.

Part of [hackert-ui](https://github.com/tolu-c/hackert-ui). Install matching versions of all `@hackert-ui/*` packages.

## License

MIT
