import { autoUpdate, flip, offset, shift, size, useFloating } from "@floating-ui/react-dom";
import { cn } from "@hackert-ui/utils";
import { useEffect, useId, useRef, type ReactNode } from "react";
import type { CalendarProps, DateFieldProps } from "../types";
import { DatesStyles, useDatesTheme } from "./styles";

interface Props extends CalendarProps, DateFieldProps {
  readonly display: string;
  readonly stored: readonly string[];
  readonly opened: boolean;
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly onClear: () => void;
  readonly children: ReactNode;
}

const MIDDLEWARE = [
  offset(4),
  flip({ padding: 8 }),
  shift({ padding: 8 }),
  size({
    padding: 8,
    apply({ availableHeight, elements }) {
      elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
    },
  }),
];

export function DateField({
  label,
  placeholder,
  clearable,
  id,
  name,
  description,
  error,
  "aria-label": ariaLabel,
  disabled,
  fullWidth,
  className,
  style,
  display,
  stored,
  opened,
  onOpen,
  onClose,
  onClear,
  children,
}: Props) {
  const generated = useId();
  const inputId = id ?? generated;
  const dialogId = `${inputId}-dialog`;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const theme = useDatesTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const { refs, floatingStyles } = useFloating({
    open: opened,
    placement: "bottom-start",
    strategy: "fixed",
    middleware: MIDDLEWARE,
    whileElementsMounted: autoUpdate,
  });
  const open = opened && !disabled;

  // Listeners belong to the open popup. Event callbacks read the latest render
  // without moving focus again when a draft or selection changes.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (disabled && opened) closeRef.current();
  }, [disabled, opened]);
  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    const doc = root?.ownerDocument;
    const frame = requestAnimationFrame(() => {
      // Do not override a control the user focused before this frame ran.
      if (doc?.activeElement !== inputRef.current) return;
      popupRef.current?.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus();
    });
    const contains = (target: EventTarget | null) =>
      target instanceof Node && !!root?.contains(target);
    const onPointerDown = (event: PointerEvent) => {
      if (contains(event.target)) return;
      closeRef.current();
      // A focusable outside target takes focus naturally; otherwise restore it.
      requestAnimationFrame(() => {
        if (doc?.activeElement === doc?.body) inputRef.current?.focus();
      });
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!contains(event.target)) closeRef.current();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeRef.current();
      inputRef.current?.focus();
    };
    doc?.addEventListener("pointerdown", onPointerDown);
    doc?.addEventListener("focusin", onFocusIn);
    root?.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      doc?.removeEventListener("pointerdown", onPointerDown);
      doc?.removeEventListener("focusin", onFocusIn);
      root?.removeEventListener("keydown", onKeyDown);
      if (doc?.activeElement === doc?.body) inputRef.current?.focus();
    };
  }, [open]);

  // Selection, Apply and Clear close the popup through this frame's callbacks.
  function closeAndRestore() {
    onClose();
    inputRef.current?.focus();
  }

  return (
    <>
      <DatesStyles />
      <div
        ref={rootRef}
        className={cn("hui-date-field", className)}
        style={{ ...theme, ...style }}
        data-full-width={fullWidth ? "" : undefined}
      >
        {label ? (
          <label className="hui-date-label" htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <div className="hui-date-control" data-error={error ? "" : undefined}>
          <input
            ref={(node) => {
              inputRef.current = node;
              refs.setReference(node);
            }}
            id={inputId}
            type="text"
            className="hui-date-display"
            value={display}
            placeholder={placeholder}
            readOnly
            disabled={disabled}
            aria-label={ariaLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
            onClick={() => {
              if (open) closeAndRestore();
              else onOpen();
            }}
            onKeyDown={(event) => {
              if (["Enter", " ", "ArrowDown"].includes(event.key)) {
                event.preventDefault();
                if (!open) onOpen();
              }
            }}
          />
          {clearable && stored.length ? (
            <button
              type="button"
              className="hui-date-clear"
              aria-label="Clear value"
              disabled={disabled}
              onClick={() => {
                onClear();
                closeAndRestore();
              }}
            >
              ×
            </button>
          ) : null}
        </div>
        {name ? (
          stored.length ? (
            stored.map((item, index) => (
              <input key={index} type="hidden" name={name} value={item} disabled={disabled} />
            ))
          ) : (
            <input type="hidden" name={name} value="" disabled={disabled} />
          )
        ) : null}
        {description ? (
          <p id={descriptionId} className="hui-date-description">
            {description}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} className="hui-date-error">
            {error}
          </p>
        ) : null}
        {open ? (
          <div
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label={typeof label === "string" ? label : (ariaLabel ?? "Choose date")}
            ref={(node) => {
              popupRef.current = node;
              refs.setFloating(node);
            }}
            className="hui-date-popup"
            style={floatingStyles}
          >
            {children}
          </div>
        ) : null}
      </div>
    </>
  );
}
