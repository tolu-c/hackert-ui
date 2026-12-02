// @vitest-environment jsdom

import { act, cleanup, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vite-plus/test";
import { DatePicker, type DatePickerProps } from "./index";
import * as date from "./internal/date";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it.each(["empty", "selected", "bounded"] as const)(
  "hydrates a %s calendar across different server and client local days",
  async (mode) => {
    const props: DatePickerProps =
      mode === "selected"
        ? { value: "2024-02-16" }
        : mode === "bounded"
          ? { minDate: "2024-01-01", maxDate: "2024-12-31" }
          : {};
    const localToday = vi.spyOn(date, "today").mockReturnValue("2024-02-29");
    const markup = renderToString(<DatePicker {...props} />);
    expect(markup).not.toContain('aria-current="date"');
    expect(localToday).not.toHaveBeenCalled();
    if (mode === "empty") {
      expect(markup).toContain('aria-busy="true"');
      expect(markup).not.toContain('role="grid"');
    } else {
      expect(markup).toContain('role="grid"');
    }
    localToday.mockReturnValue("2024-03-01");
    const container = document.createElement("div");
    container.innerHTML = markup;
    document.body.append(container);
    const recoverable = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const root = hydrateRoot(container, <DatePicker {...props} />, {
      onRecoverableError: recoverable,
    });
    try {
      await act(async () => {});
      expect(container.querySelector('[aria-current="date"]')?.getAttribute("data-date")).toBe(
        "2024-03-01",
      );
      expect(
        (container.querySelector('select[aria-label="Month"]') as HTMLSelectElement).value,
      ).toBe(mode === "selected" ? "1" : "2");
      expect(container.querySelector('[aria-busy="true"]')).toBeNull();
      expect(recoverable).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      await act(async () => root.unmount());
      container.remove();
    }
  },
);

it("marks the client-local day during a normal client render", () => {
  vi.spyOn(date, "today").mockReturnValue("2024-02-29");
  render(<DatePicker />);
  const today = screen.getByRole("button", { name: "Thursday, February 29, 2024" });
  expect(today.getAttribute("aria-current")).toBe("date");
  expect(today.hasAttribute("data-today")).toBe(true);
  expect(today.tabIndex).toBe(0);
});
