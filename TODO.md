# TODO

## Dates

### DatePicker [Ref](https://mantine.dev/dates/date-picker/)

#### Props

- allow deselect
- multiple Dates
- date range
- min & max values
- fullWidth
- renderDay (but without the function, it should be automatic)

```tsx
import dayjs from "dayjs";
import { Indicator } from "@mantine/core";
import { DatePicker, DatePickerProps } from "@mantine/dates";

const dayRenderer: DatePickerProps["renderDay"] = (date) => {
  const day = dayjs(date).date();
  return (
    <Indicator size={6} color="red" offset={-5} disabled={day !== 16}>
      <div>{day}</div>
    </Indicator>
  );
};

function Demo() {
  return <DatePicker renderDay={dayRenderer} />;
}
```

```tsx
import { useState } from "react";
import { DatePicker } from "@mantine/dates";

// type = "multiple"|"range"
function Demo() {
  const [value, setValue] = useState<string[]>([]);
  return <DatePicker type="multiple" value={value} onChange={setValue} />;
}
```

### DatePickerInput

Just an input with label that renders the DatePicker as a popup/dropdown/combobox below, with the same props as the `DatePicker`

#### Additional Props

- label
- value format (use the valueFormat prop to change the [dayjs format](https://day.js.org/docs/en/display/format) of the value label)
- clearable

#### Example

```tsx
import { useState } from "react";
import { DatePickerInput } from "@mantine/dates";

function Demo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <DatePickerInput label="Pick date" placeholder="Pick date" value={value} onChange={setValue} />
  );
}
```

### DateTimePicker

```tsx
import { DateTimePicker } from "@mantine/dates";

function Demo() {
  return <DateTimePicker label="Pick date and time" placeholder="Pick date and time" />;
}
```

## Date lib functions and formats

should this be created here with dayjs ? or leave it to the repo to handle the date formatting how they wanna
