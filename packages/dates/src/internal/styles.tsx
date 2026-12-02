import { byScheme, useSafeAppTheme, useVariantColors } from "@hackert-ui/core";
import type { CSSProperties } from "react";

export function useDatesTheme(): CSSProperties {
  const theme = useSafeAppTheme();
  const light = useVariantColors("primary", "light");
  const dark = useVariantColors("primary", "dark");
  return {
    "--hui-date-primary": byScheme(light.background, dark.background),
    "--hui-date-on-primary": byScheme(light.foreground, dark.foreground),
    "--hui-date-danger": byScheme(theme.colors.danger, theme.dark.colors.danger),
    "--hui-date-radius": theme.radius.md,
    "--hui-date-space": theme.spacing.sm,
    "--hui-date-font": theme.fontFamily,
  } as CSSProperties;
}

export function DatesStyles() {
  return (
    <style href="hui-dates" precedence="default">
      {CSS}
    </style>
  );
}

const CSS = `@layer theme, base, components, utilities;
@layer components {
  .hui-date-calendar, .hui-date-field { box-sizing: border-box; font-family: var(--hui-date-font); font-size: 14px; color: light-dark(#171717, #f5f5f5); }
  .hui-date-calendar { container-type: inline-size; width: 19rem; max-width: 100%; padding: var(--hui-date-space); border-radius: var(--hui-date-radius); background: light-dark(#fff, #171717); }
  .hui-date-calendar[data-full-width], .hui-date-field[data-full-width] { width: 100%; }
  .hui-date-calendar[aria-busy="true"] { min-height: 20rem; }
  .hui-date-calendar[data-disabled] { opacity: .55; }
  .hui-date-header { display: flex; align-items: center; gap: .25rem; margin-bottom: .5rem; }
  .hui-date-header select { min-width: 0; flex: 1; border: 0; background: light-dark(#fff, #171717); color: inherit; padding: .4rem .15rem; font: inherit; border-radius: var(--hui-date-radius); }
  .hui-date-header button, .hui-date-day { font: inherit; color: inherit; background: transparent; border: 0; border-radius: var(--hui-date-radius); cursor: pointer; }
  .hui-date-header button { width: 2rem; height: 2rem; flex: none; }
  .hui-date-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .hui-date-weekday { text-align: center; padding: .5rem 0; color: light-dark(#737373, #a3a3a3); font-size: .75rem; }
  .hui-date-day { position: relative; width: 100%; min-width: 0; height: 2.25rem; padding: 0; }
  .hui-date-day[data-outside] { color: light-dark(#737373, #a3a3a3); }
  .hui-date-day[data-today] { box-shadow: inset 0 0 0 1px var(--hui-date-primary); }
  .hui-date-day[data-in-range] { background: color-mix(in srgb, var(--hui-date-primary) 16%, transparent); border-radius: 0; }
  .hui-date-day[data-selected] { background: var(--hui-date-primary); color: var(--hui-date-on-primary); }
  .hui-date-marker { position: absolute; bottom: 3px; left: 50%; translate: -50% 0; display: flex; gap: 2px; }
  .hui-date-marker-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--hui-date-marker, var(--hui-date-primary)); outline: 1px solid light-dark(#fff, #171717); }
  .hui-date-field { width: 19rem; max-width: 100%; display: flex; flex-direction: column; gap: .375rem; }
  .hui-date-label { font-weight: 500; }
  .hui-date-control { display: flex; align-items: center; border: 1px solid light-dark(#d4d4d4, #525252); border-radius: var(--hui-date-radius); background: light-dark(#fff, #171717); }
  .hui-date-control:focus-within { border-color: var(--hui-date-primary); }
  .hui-date-control[data-error] { border-color: var(--hui-date-danger); }
  .hui-date-display { width: 100%; min-width: 0; border: 0; border-radius: inherit; padding: .625rem .75rem; font: inherit; font-size: 16px; color: inherit; background: transparent; cursor: pointer; text-overflow: ellipsis; }
  .hui-date-display::placeholder { color: light-dark(#737373, #a3a3a3); }
  .hui-date-clear { flex: none; margin-right: .25rem; width: 2rem; height: 2rem; border: 0; border-radius: var(--hui-date-radius); color: inherit; background: transparent; cursor: pointer; font-size: 1.25rem; }
  .hui-date-description, .hui-date-error { font-size: .8rem; margin: 0; }
  .hui-date-description { color: light-dark(#525252, #a3a3a3); }
  .hui-date-error { color: var(--hui-date-danger); }
  .hui-date-popup { z-index: 1000; width: min(20rem, calc(100vw - 16px)); max-height: calc(100dvh - 16px); overflow: auto; overscroll-behavior: contain; border: 1px solid light-dark(#d4d4d4, #525252); border-radius: var(--hui-date-radius); background: light-dark(#fff, #171717); box-shadow: 0 8px 24px #0002; }
  .hui-date-popup .hui-date-calendar { container-type: inline-size; width: 100%; }
  .hui-date-time { display: flex; align-items: center; gap: .5rem; padding: .5rem var(--hui-date-space); }
  .hui-date-time label { display: flex; flex-direction: column; gap: .25rem; flex: 1; }
  .hui-date-time input { width: 100%; box-sizing: border-box; background: transparent; color: inherit; border: 1px solid light-dark(#d4d4d4, #525252); border-radius: var(--hui-date-radius); padding: .5rem; font: inherit; font-size: 16px; }
  .hui-date-apply { display: block; width: calc(100% - 2 * var(--hui-date-space)); margin: .5rem var(--hui-date-space) var(--hui-date-space); padding: .6rem; border: 0; border-radius: var(--hui-date-radius); background: var(--hui-date-primary); color: var(--hui-date-on-primary); font: inherit; cursor: pointer; }
  .hui-date-day:focus-visible, .hui-date-header :focus-visible, .hui-date-display:focus-visible, .hui-date-clear:focus-visible, .hui-date-time input:focus-visible, .hui-date-apply:focus-visible { outline: 2px solid var(--hui-date-primary); outline-offset: 2px; z-index: 1; }
  .hui-date-field :disabled, .hui-date-calendar :disabled { cursor: not-allowed; opacity: .4; }
  @container (max-width: 15rem) {
    .hui-date-header { display: grid; grid-template-columns: 1.5rem minmax(0, 1fr) 1.5rem; }
    .hui-date-header button { grid-row: 1 / span 2; width: 1.5rem; }
    .hui-date-header button:first-child { grid-column: 1; }
    .hui-date-header button:last-child { grid-column: 3; }
    .hui-date-header select { grid-column: 2; width: 100%; text-align: center; }
  }
  @media (hover: hover) and (pointer: fine) {
    .hui-date-day:hover:not(:disabled):not([data-selected]), .hui-date-header button:hover:not(:disabled), .hui-date-clear:hover:not(:disabled) { background: color-mix(in srgb, var(--hui-date-primary) 12%, transparent); }
  }
}`;
