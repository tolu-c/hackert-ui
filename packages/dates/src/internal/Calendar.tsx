import { cn } from "@hackert-ui/utils";
import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { CalendarProps, DatePickerType } from "../types";
import { civil, clamp, DATE, firstDate, inBounds, today, validDate, type Value } from "./date";
import { DatesStyles, useDatesTheme } from "./styles";

interface Props extends CalendarProps {
  readonly type: DatePickerType;
  readonly value: Value;
  readonly onSelect: (date: string) => void;
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = Array.from({ length: 12 }, (_, month) =>
  civil(`2024-${String(month + 1).padStart(2, "0")}-01`).format("MMMM"),
);

// The local day is unknown during SSR and the first hydration render.
const subscribeToToday = () => () => {};
const serverToday = () => null;

export function Calendar(props: Props) {
  const currentDate = useSyncExternalStore(subscribeToToday, today, serverToday);
  const theme = useDatesTheme();
  const selected = firstDate(props.value);
  const anchor =
    (selected && validDate(selected) ? selected : null) ??
    currentDate ??
    (props.minDate && validDate(props.minDate) ? props.minDate : null) ??
    (props.maxDate && validDate(props.maxDate) ? props.maxDate : null);

  return (
    <>
      <DatesStyles />
      <div
        className={cn("hui-date-calendar", props.className)}
        style={{ ...theme, ...props.style }}
        data-full-width={props.fullWidth ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        aria-label={props["aria-label"] ?? "Choose date"}
        aria-busy={!anchor || undefined}
      >
        {anchor ? <CalendarGrid {...props} anchor={anchor} currentDate={currentDate} /> : null}
      </div>
    </>
  );
}

function CalendarGrid({
  type,
  value,
  onSelect,
  minDate,
  maxDate,
  markers = [],
  disabled,
  anchor,
  currentDate,
}: Props & { readonly anchor: string; readonly currentDate: string | null }) {
  const headingId = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const min = minDate && validDate(minDate) ? minDate : undefined;
  const max = maxDate && validDate(maxDate) ? maxDate : undefined;
  const chosenDate = firstDate(value);
  const selectedDate = chosenDate && validDate(chosenDate) ? chosenDate : null;
  const initial = () => clamp(anchor, min, max);
  const [navigation, setNavigation] = useState(() => ({
    selectedDate,
    todayKnown: currentDate !== null,
    focused: initial(),
    month: civil(initial()).startOf("month").format(DATE),
  }));
  const { focused, month, todayKnown } = navigation;

  // Only a changed selection or the initial client-day snapshot resets the view.
  // Unrelated rerenders must preserve deliberate month navigation.
  if (navigation.selectedDate !== selectedDate || (!todayKnown && currentDate !== null)) {
    const reveal = selectedDate ?? (!todayKnown ? currentDate : null);
    const next = reveal ? clamp(reveal, min, max) : null;
    setNavigation({
      ...navigation,
      selectedDate,
      todayKnown: currentDate !== null,
      ...(next ? { focused: next, month: civil(next).startOf("month").format(DATE) } : {}),
    });
  }

  function setFocused(date: string) {
    // Popup autofocus may have queued a focus event from the previous selection.
    setNavigation((current) =>
      current.selectedDate === selectedDate ? { ...current, focused: date } : current,
    );
  }
  const view = civil(clamp(month, min, max)).startOf("month");
  const first = view.subtract((view.day() + 6) % 7, "day");
  const days = Array.from({ length: 42 }, (_, index) => first.add(index, "day").format(DATE));
  const available = (date: string) => !disabled && inBounds(date, min, max);
  const monthAvailable = (date: string) =>
    (!min || civil(date).endOf("month").format(DATE) >= min) &&
    (!max || civil(date).startOf("month").format(DATE) <= max);
  const active =
    days.includes(focused) && available(focused)
      ? focused
      : days.find((date) => available(date) && civil(date).month() === view.month());
  const year = view.year();
  const startYear = min ? civil(min).year() : Math.max(1, year - 100);
  const endYear = max ? civil(max).year() : Math.min(9999, year + 100);
  const years = Array.from(
    { length: Math.max(0, endYear - startYear + 1) },
    (_, index) => startYear + index,
  );
  if (!years.includes(year)) years.push(year);
  const selected = Array.isArray(value) ? value : [value];
  const rangeStart = type === "range" && Array.isArray(value) ? value[0] : null;
  const rangeEnd = type === "range" && Array.isArray(value) ? value[1] : null;

  function changeMonth(date: string) {
    const next = clamp(date, min, max);
    setNavigation((current) => ({
      ...current,
      month: civil(next).startOf("month").format(DATE),
      focused: next,
    }));
  }

  function moveFocus(date: string) {
    const next = clamp(date, min, max);
    if (!available(next)) return;
    setNavigation((current) => ({
      ...current,
      month: civil(next).startOf("month").format(DATE),
      focused: next,
    }));
    // After React renders the new month, focus the one roving day tab stop.
    requestAnimationFrame(() =>
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus(),
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const current = civil(date);
    const weekday = (current.day() + 6) % 7;
    let next: string;
    switch (event.key) {
      case "ArrowLeft":
        next = current.subtract(1, "day").format(DATE);
        break;
      case "ArrowRight":
        next = current.add(1, "day").format(DATE);
        break;
      case "ArrowUp":
        next = current.subtract(7, "day").format(DATE);
        break;
      case "ArrowDown":
        next = current.add(7, "day").format(DATE);
        break;
      case "Home":
        next = current.subtract(weekday, "day").format(DATE);
        break;
      case "End":
        next = current.add(6 - weekday, "day").format(DATE);
        break;
      case "PageUp":
        next = current.subtract(1, "month").format(DATE);
        break;
      case "PageDown":
        next = current.add(1, "month").format(DATE);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  }

  return (
    <>
      <div className="hui-date-header">
        <button
          type="button"
          aria-label="Previous month"
          disabled={disabled || !monthAvailable(view.subtract(1, "month").format(DATE))}
          onClick={() => changeMonth(view.subtract(1, "month").format(DATE))}
        >
          ‹
        </button>
        <select
          aria-label="Month"
          value={view.month()}
          disabled={disabled}
          onChange={(event) => changeMonth(view.month(Number(event.target.value)).format(DATE))}
        >
          {MONTHS.map((name, index) => (
            <option
              key={name}
              value={index}
              disabled={!monthAvailable(view.month(index).format(DATE))}
            >
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Year"
          value={year}
          disabled={disabled}
          onChange={(event) => changeMonth(view.year(Number(event.target.value)).format(DATE))}
        >
          {years
            .sort((a, b) => a - b)
            .map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
        </select>
        <button
          type="button"
          aria-label="Next month"
          disabled={disabled || !monthAvailable(view.add(1, "month").format(DATE))}
          onClick={() => changeMonth(view.add(1, "month").format(DATE))}
        >
          ›
        </button>
      </div>
      <span
        id={headingId}
        aria-live="polite"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {view.format("MMMM YYYY")}
      </span>
      <div
        role="grid"
        aria-labelledby={headingId}
        aria-multiselectable={type !== "default" || undefined}
        ref={gridRef}
      >
        <div role="row" className="hui-date-week">
          {WEEKDAYS.map((day) => (
            <span key={day} role="columnheader" aria-label={day} className="hui-date-weekday">
              {day.slice(0, 2)}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} role="row" className="hui-date-week">
            {days.slice(row * 7, row * 7 + 7).map((date) => {
              const day = civil(date);
              const marked = markers.filter((marker) => marker.date === date);
              const chosen = selected.includes(date);
              const inside = !!rangeStart && !!rangeEnd && date > rangeStart && date < rangeEnd;
              const name = [
                day.format("dddd, MMMM D, YYYY"),
                ...marked.map((marker) => marker.label).filter(Boolean),
              ].join(", ");
              return (
                <div role="gridcell" key={date} aria-selected={chosen || inside}>
                  <button
                    type="button"
                    data-date={date}
                    tabIndex={date === active ? 0 : -1}
                    disabled={!available(date)}
                    aria-label={name}
                    aria-current={date === currentDate ? "date" : undefined}
                    aria-pressed={chosen || inside}
                    className="hui-date-day"
                    data-selected={chosen ? "" : undefined}
                    data-in-range={inside ? "" : undefined}
                    data-today={date === currentDate ? "" : undefined}
                    data-outside={day.month() !== view.month() ? "" : undefined}
                    onFocus={() => setFocused(date)}
                    onKeyDown={(event) => onKeyDown(event, date)}
                    onClick={() => {
                      setFocused(date);
                      onSelect(date);
                    }}
                  >
                    {day.date()}
                    {marked.length ? (
                      <span className="hui-date-marker" aria-hidden="true">
                        {marked.map((marker, index) => (
                          <span
                            key={index}
                            className="hui-date-marker-dot"
                            style={
                              marker.color
                                ? ({ "--hui-date-marker": marker.color } as CSSProperties)
                                : undefined
                            }
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
