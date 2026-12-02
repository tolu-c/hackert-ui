// @vitest-environment jsdom

import { AppProvider } from "@hackert-ui/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { DatePicker, DatePickerInput, DateTimeFormats, DateTimePicker } from "./index";
import type { DatePickerProps, DateRange } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const bounds = { minDate: "2024-02-01", maxDate: "2024-02-29" };
const day = (number: number) =>
  screen.getByRole("button", { name: new RegExp(`February ${number}, 2024$`) });

function Selection({ type = "default" }: { type?: "default" | "multiple" | "range" }) {
  const [single, setSingle] = useState<string | null>(null);
  const [multiple, setMultiple] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>([null, null]);
  const selection: DatePickerProps =
    type === "range"
      ? { type, value: range, onChange: setRange }
      : type === "multiple"
        ? { type, value: multiple, onChange: setMultiple }
        : { value: single, onChange: setSingle, allowDeselect: true };
  return (
    <>
      <DatePicker {...bounds} {...selection} />
      <output>
        {JSON.stringify(type === "range" ? range : type === "multiple" ? multiple : single)}
      </output>
    </>
  );
}

describe("calendar selection", () => {
  it("selects and deselects a controlled single date", () => {
    render(<Selection />);
    fireEvent.click(day(16));
    expect(screen.getByRole("status").textContent).toBe('"2024-02-16"');
    fireEvent.click(day(16));
    expect(screen.getByRole("status").textContent).toBe("null");
  });
  it("keeps uncontrolled state and ignores defaultValue changes after mount", () => {
    const { rerender } = render(<DatePicker {...bounds} defaultValue="2024-02-16" />);
    fireEvent.click(day(17));
    rerender(<DatePicker {...bounds} defaultValue="2024-02-18" />);
    expect(day(17).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(day(17));
    expect(day(17).getAttribute("aria-pressed")).toBe("true");
  });
  it("emits but does not overwrite controlled values outside the bounds", () => {
    const onChange = vi.fn();
    render(<DatePicker {...bounds} value="2024-01-30" onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(day(16));
    expect(onChange).toHaveBeenCalledWith("2024-02-16");
    expect(day(16).getAttribute("aria-pressed")).toBe("false");
  });
  it.each(["default", "multiple", "range"] as const)(
    "reveals updated controlled %s dates without resetting manual navigation on unrelated renders",
    (type) => {
      const onChange = vi.fn();
      const propsFor = (date: string): DatePickerProps =>
        type === "multiple"
          ? { type, value: [date], onChange }
          : type === "range"
            ? { type, value: [date, null], onChange }
            : { value: date, onChange };
      const { rerender } = render(<DatePicker {...propsFor("2024-02-16")} />);
      rerender(<DatePicker {...propsFor("2025-03-17")} />);
      const selected = screen.getByRole("button", { name: "Monday, March 17, 2025" });
      expect((screen.getByLabelText("Month") as HTMLSelectElement).value).toBe("2");
      expect((screen.getByLabelText("Year") as HTMLSelectElement).value).toBe("2025");
      expect(selected.tabIndex).toBe(0);
      expect(selected.getAttribute("aria-pressed")).toBe("true");
      fireEvent.click(screen.getByLabelText("Next month"));
      rerender(<DatePicker {...propsFor("2025-03-17")} markers={[]} />);
      expect((screen.getByLabelText("Month") as HTMLSelectElement).value).toBe("3");
      expect(onChange).not.toHaveBeenCalled();
    },
  );
  it("uses the right empty value when an uncontrolled picker changes mode", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DatePicker {...bounds} defaultValue="2024-02-16" onChange={onChange} />,
    );
    rerender(<DatePicker {...bounds} type="multiple" onChange={onChange} />);
    fireEvent.click(day(17));
    expect(onChange).toHaveBeenLastCalledWith(["2024-02-17"]);
    rerender(<DatePicker {...bounds} type="range" onChange={onChange} />);
    fireEvent.click(day(20));
    expect(onChange).toHaveBeenLastCalledWith(["2024-02-20", null]);
  });
  it("toggles individual multiple dates", () => {
    render(<Selection type="multiple" />);
    fireEvent.click(day(16));
    fireEvent.click(day(17));
    fireEvent.click(day(16));
    expect(screen.getByRole("status").textContent).toBe('["2024-02-17"]');
  });
  it("orders reversed ranges, renders interiors, and restarts after completion", () => {
    render(<Selection type="range" />);
    fireEvent.click(day(20));
    expect(screen.getByRole("status").textContent).toBe('["2024-02-20",null]');
    fireEvent.click(day(16));
    expect(screen.getByRole("status").textContent).toBe('["2024-02-16","2024-02-20"]');
    expect(day(18).hasAttribute("data-in-range")).toBe(true);
    fireEvent.click(day(18));
    expect(screen.getByRole("status").textContent).toBe('["2024-02-18",null]');
  });
  it("allows same-day ranges", () => {
    render(<Selection type="range" />);
    fireEvent.click(day(16));
    fireEvent.click(day(16));
    expect(screen.getByRole("status").textContent).toBe('["2024-02-16","2024-02-16"]');
  });
  it("completes a programmatic incomplete range with only an end", () => {
    const onChange = vi.fn();
    render(
      <DatePicker {...bounds} type="range" value={[null, "2024-02-20"]} onChange={onChange} />,
    );
    fireEvent.click(day(16));
    expect(onChange).toHaveBeenCalledWith(["2024-02-16", "2024-02-20"]);
  });
  it("supports inclusive bounds and leap day and disables month navigation", () => {
    const onChange = vi.fn();
    render(<DatePicker {...bounds} onChange={onChange} />);
    expect((screen.getByLabelText("Previous month") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByLabelText("Next month") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByLabelText("Friday, March 1, 2024") as HTMLButtonElement).disabled).toBe(
      true,
    );
    fireEvent.click(day(1));
    fireEvent.click(day(29));
    expect(onChange.mock.calls).toEqual([["2024-02-01"], ["2024-02-29"]]);
  });
  it("updates the visible month when bounds change without correcting controlled selection", () => {
    const onChange = vi.fn();
    const { rerender } = render(<DatePicker value="2024-02-16" onChange={onChange} />);
    rerender(
      <DatePicker
        value="2024-02-16"
        onChange={onChange}
        minDate="2025-03-10"
        maxDate="2025-03-20"
      />,
    );
    expect((screen.getByLabelText("Year") as HTMLSelectElement).value).toBe("2025");
    expect((screen.getByLabelText("Month") as HTMLSelectElement).value).toBe("2");
    fireEvent.click(screen.getByRole("button", { name: "Monday, March 10, 2025" }));
    expect(onChange).toHaveBeenCalledWith("2025-03-10");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("announces marker labels and supports several automatic indicators", () => {
    render(
      <DatePicker
        {...bounds}
        markers={[
          { date: "2024-02-16", label: "Release" },
          { date: "2024-02-16", label: "Meeting", color: "red" },
        ]}
      />,
    );
    const button = screen.getByRole("button", {
      name: "Friday, February 16, 2024, Release, Meeting",
    });
    expect(button.querySelectorAll(".hui-date-marker-dot")).toHaveLength(2);
    expect(button.querySelectorAll(".hui-date-marker-dot")[1]?.getAttribute("style")).toContain(
      "red",
    );
  });
  it("disables every interaction", () => {
    const onChange = vi.fn();
    render(<DatePicker {...bounds} disabled onChange={onChange} />);
    fireEvent.click(day(16));
    expect(onChange).not.toHaveBeenCalled();
    expect(
      screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled),
    ).toBe(true);
  });
  it("uses theme variables and both colour schemes", () => {
    const { container } = render(
      <AppProvider
        theme={{
          colors: { primary: "#123456" },
          dark: { colors: { primary: "#abcdef" } },
          radius: { md: "13px" },
        }}
      >
        <DatePicker {...bounds} fullWidth />
      </AppProvider>,
    );
    const calendar = container.querySelector<HTMLElement>(".hui-date-calendar");
    expect(calendar?.style.getPropertyValue("--hui-date-primary")).toBe(
      "light-dark(#123456, #abcdef)",
    );
    expect(calendar?.style.getPropertyValue("--hui-date-radius")).toBe("13px");
    expect(calendar?.hasAttribute("data-full-width")).toBe(true);
  });
});

describe("calendar keyboard", () => {
  it.each([
    ["ArrowLeft", "Thursday, February 15, 2024"],
    ["ArrowRight", "Saturday, February 17, 2024"],
    ["ArrowUp", "Friday, February 9, 2024"],
    ["ArrowDown", "Friday, February 23, 2024"],
    ["Home", "Monday, February 12, 2024"],
    ["End", "Sunday, February 18, 2024"],
    ["PageUp", "Tuesday, January 16, 2024"],
    ["PageDown", "Saturday, March 16, 2024"],
  ])("moves with %s", async (key, name) => {
    render(<DatePicker defaultValue="2024-02-16" />);
    day(16).focus();
    fireEvent.keyDown(day(16), { key });
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name })));
    expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
  });
  it("clamps keyboard movement to inclusive bounds", async () => {
    render(<DatePicker {...bounds} defaultValue="2024-02-01" />);
    day(1).focus();
    fireEvent.keyDown(day(1), { key: "ArrowLeft" });
    await waitFor(() => expect(document.activeElement).toBe(day(1)));
  });
  it("crosses year and leap-month boundaries and selects with Enter and Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker defaultValue="2023-12-31" onChange={onChange} />);
    const last = screen.getByLabelText("Sunday, December 31, 2023");
    last.focus();
    await user.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Monday, January 1, 2024"),
    );
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2024-01-01");
    await user.selectOptions(screen.getByLabelText("Month"), "1");
    const leap = screen.getByLabelText("Thursday, February 29, 2024");
    leap.focus();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith("2024-02-29");
    await user.selectOptions(screen.getByLabelText("Year"), "2025");
    expect(screen.queryByLabelText("Thursday, February 29, 2024")).toBeNull();
  });
});

describe("picker input", () => {
  it.each(["Month", "Year"])(
    "does not steal focus from %s when popup autofocus runs late",
    async (name) => {
      const user = userEvent.setup();
      const frames: FrameRequestCallback[] = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
        frames.push(callback);
        return frames.length;
      });
      render(<DatePickerInput {...bounds} label="Date" />);
      await user.click(screen.getByRole("textbox", { name: "Date" }));
      const control = screen.getByLabelText(name);
      control.focus();
      expect(frames).not.toHaveLength(0);
      act(() => frames.forEach((callback) => callback(0)));
      expect(document.activeElement).toBe(control);
      expect(screen.getByRole("dialog")).toBeTruthy();
    },
  );

  it("reveals a new controlled date while its popup is open", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <DatePickerInput label="Date" value="2024-02-16" onChange={onChange} />,
    );
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    rerender(<DatePickerInput label="Date" value="2025-03-17" onChange={onChange} />);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Monday, March 17, 2025" }).tabIndex).toBe(0);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("shows the placeholder for an empty range initially and after clearing", async () => {
    const user = userEvent.setup();
    render(
      <DatePickerInput
        {...bounds}
        type="range"
        label="Dates"
        placeholder="Pick a range"
        clearable
      />,
    );
    const input = screen.getByRole("textbox", { name: "Dates" }) as HTMLInputElement;
    expect(input.value).toBe("");
    expect(input.placeholder).toBe("Pick a range");
    await user.click(input);
    await user.click(day(16));
    await user.click(day(20));
    expect(input.value).toBe("February 16, 2024 – February 20, 2024");
    await user.click(screen.getByLabelText("Clear value"));
    expect(input.value).toBe("");
    expect(input.placeholder).toBe("Pick a range");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens a named nonmodal dialog, selects, closes and restores focus", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePickerInput
        {...bounds}
        label="Birthday"
        name="birthday"
        onChange={onChange}
        description="Choose a day"
        error="Required"
      />,
    );
    const input = screen.getByLabelText("Birthday") as HTMLInputElement;
    expect(input.readOnly).toBe(true);
    expect(input.getAttribute("aria-describedby")).toContain("description");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    await user.click(input);
    expect(screen.getByRole("dialog", { name: "Birthday" }).getAttribute("aria-modal")).toBe(
      "false",
    );
    await user.click(day(16));
    expect(onChange).toHaveBeenCalledWith("2024-02-16");
    expect(input.value).toBe("February 16, 2024");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(input);
    expect(document.querySelector('input[name="birthday"]')?.getAttribute("value")).toBe(
      "2024-02-16",
    );
  });
  it("opens by keyboard, dismisses by Escape, outside click and Tab without trapping focus", async () => {
    const user = userEvent.setup();
    render(
      <>
        <DatePickerInput {...bounds} label="Date" />
        <button>Next field</button>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Date" });
    input.focus();
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.hasAttribute("data-date")).toBe(true));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(input);
    await user.click(input);
    await user.click(screen.getByText("Next field"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByText("Next field"));
    await user.click(input);
    await waitFor(() => expect(document.activeElement?.hasAttribute("data-date")).toBe(true));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText("Next field"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it.each(["default", "multiple", "range"] as const)(
    "clears %s to its empty value without opening",
    async (type) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const props: DatePickerProps =
        type === "multiple"
          ? { type, defaultValue: ["2024-02-16"], onChange }
          : type === "range"
            ? { type, defaultValue: ["2024-02-16", null], onChange }
            : { defaultValue: "2024-02-16", onChange };
      render(<DatePickerInput {...props} label="Date" clearable />);
      await user.click(screen.getByLabelText("Clear value"));
      expect(onChange).toHaveBeenCalledWith(
        type === "multiple" ? [] : type === "range" ? [null, null] : null,
      );
      expect(screen.queryByRole("dialog")).toBeNull();
    },
  );
  it("keeps multiple open and closes only on range completion", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DatePickerInput {...bounds} type="multiple" label="Date" />);
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(16));
    await user.click(day(17));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "February 16, 2024, February 17, 2024",
    );
    rerender(<DatePickerInput key="range" {...bounds} type="range" label="Date" />);
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(20));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "February 20, 2024 – ",
    );
    await user.click(day(16));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "February 16, 2024 – February 20, 2024",
    );
  });
  it("leaves controlled input values unchanged, even outside bounds", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePickerInput {...bounds} value="2024-01-01" onChange={onChange} label="Date" />);
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(16));
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "January 1, 2024",
    );
  });
  it("closes an open popup when disabled and keeps it closed on re-enable", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DatePickerInput {...bounds} label="Date" />);
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    rerender(<DatePickerInput {...bounds} label="Date" disabled />);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<DatePickerInput {...bounds} label="Date" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("does not open or clear when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePickerInput
        label="Date"
        defaultValue="2024-02-16"
        clearable
        disabled
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(screen.getByLabelText("Clear value"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});

const formats: [DateTimeFormats, string][] = [
  [DateTimeFormats.DisplayWithTime, "Feb 16, 2024 at 1:05 PM"],
  [DateTimeFormats.Day, "Friday"],
  [DateTimeFormats.ShortDay, "Fri"],
  [DateTimeFormats.MonthDay, "February 16"],
  [DateTimeFormats.ShortMonthDay, "Feb 16"],
  [DateTimeFormats.DayMonth, "16 Feb"],
  [DateTimeFormats.MonthDayYear, "Feb 16 2024"],
  [DateTimeFormats.DayYear, "16, 2024"],
  [DateTimeFormats.YearMonthDay, "2024-02-16"],
  [DateTimeFormats.DayMonthYear, "16 Feb 2024"],
  [DateTimeFormats.DayMonthYearDashed, "16-02-2024"],
  [DateTimeFormats.FullDateWithMonth, "16 February, 2024"],
  [DateTimeFormats.DayDateMonth, "Fri, 16 Feb"],
  [DateTimeFormats.DayDateMonthYear, "Fri, 16 Feb 2024"],
  [DateTimeFormats.FullMonthDayYear, "February 16, 2024"],
  [DateTimeFormats.DayMonthDate, "Fri, Feb 16"],
  [DateTimeFormats.Time, "01:05 PM"],
];

describe("formats", () => {
  it("covers every supplied enum member", () =>
    expect(formats).toHaveLength(Object.keys(DateTimeFormats).length));
  it.each(formats)("formats %s without changing canonical values", (format, expected) => {
    const onChange = vi.fn();
    render(
      <DateTimePicker
        label="Date"
        value="2024-02-16T13:05"
        valueFormat={format}
        name="date"
        onChange={onChange}
      />,
    );
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      expected,
    );
    expect(document.querySelector('input[name="date"]')?.getAttribute("value")).toBe(
      "2024-02-16T13:05",
    );
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("date-time draft", () => {
  it.each(["Hours (24-hour)", "Minutes"])(
    "applies a valid draft on Enter in %s without submitting the surrounding form",
    async (field) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const onSubmit = vi.fn();
      const frames: FrameRequestCallback[] = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
        frames.push(callback);
        return frames.length;
      });
      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <DateTimePicker
            label="Date"
            name="appointment"
            defaultValue="2024-02-16T13:05"
            onChange={onChange}
          />
          <button type="submit">Save form</button>
        </form>,
      );
      const input = screen.getByRole("textbox", { name: "Date" });
      await user.click(input);
      fireEvent.change(screen.getByLabelText("Hours (24-hour)"), { target: { value: "14" } });
      fireEvent.change(screen.getByLabelText("Minutes"), { target: { value: "30" } });
      const timeField = screen.getByLabelText(field);
      timeField.focus();
      expect(frames).not.toHaveLength(0);
      act(() => frames.forEach((callback) => callback(0)));
      expect(document.activeElement).toBe(timeField);
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      expect(onChange).toHaveBeenCalledWith("2024-02-16T14:30");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(input);
      expect(document.querySelector('input[name="appointment"]')?.getAttribute("value")).toBe(
        "2024-02-16T14:30",
      );
    },
  );
  it.each(["", "15"])(
    "prevents Enter submission without applying an incomplete or out-of-bounds draft (hours=%s)",
    async (hours) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const onSubmit = vi.fn();
      const frames: FrameRequestCallback[] = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
        frames.push(callback);
        return frames.length;
      });
      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <DateTimePicker
            label="Date"
            defaultValue="2024-02-16T13:05"
            minDate="2024-02-16T13:00"
            maxDate="2024-02-16T14:00"
            onChange={onChange}
          />
          <button type="submit">Save form</button>
        </form>,
      );
      await user.click(screen.getByRole("textbox", { name: "Date" }));
      const field = screen.getByLabelText("Hours (24-hour)");
      fireEvent.change(field, { target: { value: hours } });
      field.focus();
      expect(frames).not.toHaveLength(0);
      act(() => frames.forEach((callback) => callback(0)));
      expect(document.activeElement).toBe(field);
      await user.keyboard("{Enter}");
      expect(onSubmit).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeTruthy();
    },
  );

  it("requires a date, defaults time to midnight and only commits on Apply", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateTimePicker
        {...bounds}
        minDate="2024-02-01T00:00"
        maxDate="2024-02-29T23:59"
        label="Appointment"
        onChange={onChange}
      />,
    );
    await user.click(screen.getByLabelText("Appointment"));
    expect((screen.getByText("Apply") as HTMLButtonElement).disabled).toBe(true);
    await user.click(day(16));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByText("Apply"));
    expect(onChange).toHaveBeenCalledWith("2024-02-16T00:00");
    expect(document.activeElement).toBe(screen.getByLabelText("Appointment"));
  });
  it("preserves time when changing dates and cancels drafts on Escape and outside dismissal", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <DateTimePicker label="Date" defaultValue="2024-02-16T13:05" onChange={onChange} />
        <button>Outside</button>
      </>,
    );
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(17));
    expect((screen.getByLabelText("Hours (24-hour)") as HTMLInputElement).value).toBe("13");
    fireEvent.change(screen.getByLabelText("Minutes"), { target: { value: "30" } });
    await user.keyboard("{Escape}");
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    expect((screen.getByLabelText("Minutes") as HTMLInputElement).value).toBe("05");
    await user.click(day(18));
    await user.click(screen.getByText("Outside"));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(17));
    await user.click(screen.getByText("Apply"));
    expect(onChange).toHaveBeenCalledWith("2024-02-17T13:05");
  });
  it("enforces inclusive minute bounds and incomplete or invalid time", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateTimePicker
        label="Date"
        minDate="2024-02-16T13:05"
        maxDate="2024-02-16T14:30"
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    await user.click(day(16));
    const apply = screen.getByText("Apply") as HTMLButtonElement;
    expect(apply.disabled).toBe(true);
    const hours = screen.getByLabelText("Hours (24-hour)");
    const minutes = screen.getByLabelText("Minutes");
    fireEvent.change(hours, { target: { value: "13" } });
    fireEvent.change(minutes, { target: { value: "05" } });
    expect(apply.disabled).toBe(false);
    fireEvent.change(hours, { target: { value: "14" } });
    fireEvent.change(minutes, { target: { value: "30" } });
    expect(apply.disabled).toBe(false);
    fireEvent.change(minutes, { target: { value: "31" } });
    expect(apply.disabled).toBe(true);
    fireEvent.change(hours, { target: { value: "24" } });
    expect(apply.disabled).toBe(true);
    fireEvent.change(hours, { target: { value: "" } });
    expect(apply.disabled).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("keeps controlled local values and supports clearing and disabled state", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <DateTimePicker label="Date" value="2024-03-10T02:30" clearable onChange={onChange} />,
    );
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "Mar 10, 2024 at 2:30 AM",
    );
    await user.click(screen.getByLabelText("Clear value"));
    expect(onChange).toHaveBeenCalledWith(null);
    expect((screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement).value).toBe(
      "Mar 10, 2024 at 2:30 AM",
    );
    rerender(<DateTimePicker label="Date" value="2024-03-10T02:30" disabled />);
    await user.click(screen.getByRole("textbox", { name: "Date" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
