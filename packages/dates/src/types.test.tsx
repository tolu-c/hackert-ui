import { expectTypeOf, it } from "vite-plus/test";
import {
  DatePicker,
  DatePickerInput,
  DateTimePicker,
  DateTimeFormats,
  type DatePickerProps,
  type DateRange,
} from "./index";

it("exposes mode-specific values and callbacks", () => {
  const single = (
    <DatePicker onChange={(value) => expectTypeOf(value).toEqualTypeOf<string | null>()} />
  );
  const multiple = (
    <DatePickerInput
      type="multiple"
      onChange={(value) => expectTypeOf(value).toEqualTypeOf<string[]>()}
    />
  );
  const range = (
    <DatePicker type="range" onChange={(value) => expectTypeOf(value).toEqualTypeOf<DateRange>()} />
  );
  const time = (
    <DateTimePicker
      valueFormat={DateTimeFormats.Time}
      onChange={(value) => expectTypeOf(value).toEqualTypeOf<string | null>()}
    />
  );
  expectTypeOf(single).toEqualTypeOf(multiple);
  expectTypeOf(range).toEqualTypeOf(time);
  // @ts-expect-error multiple mode requires an array
  const badMultiple: DatePickerProps = { type: "multiple", value: "2024-02-16" };
  // @ts-expect-error range mode requires a pair
  const badRange: DatePickerProps = { type: "range", value: ["2024-02-16"] };
  // @ts-expect-error callback must accept multiple dates
  const badCallback: DatePickerProps = {
    type: "multiple",
    onChange: (_value: string | null) => {},
  };
  // @ts-expect-error arbitrary format strings are not public API
  const badFormat = <DatePickerInput valueFormat="DD/MM/YYYY" />;
  // @ts-expect-error even a matching enum value must use the enum
  const rawFormat = <DateTimePicker valueFormat="MMMM D, YYYY" />;
  // @ts-expect-error date-time only supports a single date
  const badTime = <DateTimePicker type="range" />;
  void [badMultiple, badRange, badCallback, badFormat, rawFormat, badTime];
});
