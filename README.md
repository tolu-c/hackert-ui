# hackert-ui

A personal React component library, split into packages so a project takes only what it needs.

| Package             | What it holds                                                       |
| ------------------- | ------------------------------------------------------------------- |
| `@hackert-ui/core`  | `AppProvider`, theme resolution, design tokens                      |
| `@hackert-ui/ui`    | Components — `Button`, `Modal`, notifications, `Loader`, `Skeleton` |
| `@hackert-ui/form`  | TanStack Form components — `FormField`, `TextInput`, `SelectInput`  |
| `@hackert-ui/hooks` | React hooks — `useDisclosure`, `useDebouncedValue`                  |
| `@hackert-ui/utils` | Framework-agnostic helpers — `cn` (no React dependency)             |
| `@hackert-ui/dates` | Standalone `DatePicker`, `DatePickerInput`, `DateTimePicker`        |

`apps/playground` is the showcase site, including all three date controls. See
[`@hackert-ui/dates`](packages/dates/README.md) for selection modes, markers, formats and local date-time values.

## Requirements

- **Node** `^22.18.0` or `>=24.11.0`. `.node-version` pins `24.11.0`, and
  `.npmrc` sets `engine-strict=true`, so any other version fails the install.
- **pnpm** `11.22.0`, as pinned by `packageManager`. Run `corepack enable` to
  get the right version automatically. Do not use `npm install`; it breaks the
  workspace links.

## Getting started

```sh
pnpm install
pnpm dev:playground   # showcase site on http://localhost:3000
```

`pnpm install` also runs `vp config`, which installs the Git hooks (see
[Toolchain](#toolchain)).

The playground resolves `@hackert-ui/*` to TypeScript **source**, so editing a
component hot-reloads without building anything. Run `pnpm dev:packages` only
when you want to inspect the `dist` output.

## Scripts

Run these from the repository root.

| Script                  | What it does                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| `pnpm dev:playground`   | Start the playground dev server on port 3000                      |
| `pnpm dev:packages`     | Rebuild every package's `dist` on change                          |
| `pnpm build`            | Build all packages, then the playground                           |
| `pnpm build:packages`   | Build each package with `vp pack` (ESM + `.d.ts`)                 |
| `pnpm build:playground` | Build the playground into `apps/playground/dist`                  |
| `pnpm lint`             | Format check, lint and type-aware checks via `vp check`           |
| `pnpm format`           | Same as `lint`, applying every safe fix                           |
| `pnpm typecheck`        | `tsc` in every workspace project                                  |
| `pnpm test`             | Run every package's tests                                         |
| `pnpm scaffold`         | Create a component or hook with its playground page               |
| `pnpm test:published`   | Pack, install and smoke-test the packages as npm would ship them  |
| `pnpm verify`           | lint → typecheck → test → build → test:published, as CI runs them |
| `pnpm changeset`        | Record a change for the next release                              |

To work on a single package, filter to it:

```sh
pnpm --filter @hackert-ui/ui test
pnpm --filter @hackert-ui/ui build
```

## Project structure

```
apps/
  playground/          TanStack Router + Tailwind showcase site
packages/
  <name>/
    src/index.ts       the package's public API
    src/<Name>/        one folder per component or hook, with its test
    package.json
    tsconfig.json      extends ../../tsconfig.base.json
    vitest.config.ts   re-exports ../../vitest.shared.ts
scripts/
  verify-published-packages.mjs   the test:published smoke test
docs/                  design notes (THEMING.md)
tsdown.config.ts       shared build config, used by vp pack
vite.config.ts         root Vite+ config: lint, fmt, staged, pack
vitest.shared.ts       shared test config (jsdom)
```

## Toolchain

The repo uses [Vite+](https://viteplus.dev/) (`vp`), which wraps Vite, Vitest,
tsdown, Oxlint and Oxfmt:

- `vp pack` builds a package with tsdown, using `tsdown.config.ts`.
- `vp test` runs Vitest. Import test APIs from `vite-plus/test`, not `vitest`.
- `vp check` formats with Oxfmt and lints with Oxlint, with type-aware rules.
- `vp dev` / `vp build` run the playground.

A pre-commit hook in `.vite-hooks/` runs `vp check --fix` on staged files.
A pre-push hook runs `vp run test` from the repository root, covering all
packages, the playground, and repository scripts. Any test failure blocks the push.

Formatting is configured in the root `vite.config.ts`. Generated files
(`routeTree.gen.ts`) and `AGENTS.md` are excluded from it.

## How package exports work

Each package declares **source** paths in `exports` and real **`dist`** paths
in `publishConfig`. `pnpm pack` swaps one for the other, so:

- **inside the workspace**, consumers get TypeScript source and instant HMR.
- **on npm**, consumers get built ESM plus type declarations.

Nothing needs to be built before the playground or the tests run.

## Using the packages in an app

```sh
pnpm add @hackert-ui/core @hackert-ui/ui @hackert-ui/utils
```

`@hackert-ui/ui` declares `core`, `utils` and `react` as **peer**
dependencies, so the app installs them itself. That keeps a single copy of
`core`'s theme context. Wrap the tree once:

```tsx
import { AppProvider } from "@hackert-ui/core";
import { Button } from "@hackert-ui/ui";

export function App() {
  return (
    <AppProvider theme={{ colors: { primary: "#0f766e" } }}>
      <Button color="primary">Save</Button>
    </AppProvider>
  );
}
```

The app must use **Tailwind v4**. Component styles declare Tailwind v4's
cascade layer order (`theme, base, components, utilities`) for the whole page,
so Tailwind v3 (unlayered preflight) or another layer scheme such as Panda CSS
will override or reorder them.

For dark mode, set the page's CSS `color-scheme` (`:root { color-scheme: light
dark; }` to follow the OS, or `.dark { color-scheme: dark; }` with a class
toggle). Components carry both palettes and pick one in CSS.

Components fall back to the default theme outside `AppProvider`. See
[`docs/THEMING.md`](docs/THEMING.md) for how theming works and what's still
open.

## Adding a component

`pnpm scaffold` does steps 1–4 in one go, then you fill in the real code and
demo:

```sh
pnpm scaffold ui CopyButton "Copies text to the clipboard."
pnpm scaffold hooks useCopy "Copies text and reports when it succeeded."
```

It keeps files that already exist, so running it for an existing component
only adds what's missing, such as the playground page. It needs the package to
have a section in `catalog.ts` already. A playground test fails when a
component or hook ships without a catalog entry; exports still in progress are
listed in `NO_PAGE_YET` in `apps/playground/src/catalog-coverage.test.ts`.

By hand:

1. Create `packages/<pkg>/src/<Name>/<Name>.tsx` and an `index.ts` barrel that
   names its exports, for example
   `export { Button, type ButtonProps } from "./Button";`. Naming them keeps
   internals out of the public API, which you're bound to by semver.
2. Re-export the folder from `packages/<pkg>/src/index.ts`.
3. Add `<Name>.test.tsx` beside it. Use Testing Library, with test APIs
   imported from `vite-plus/test`.
4. Add a playground page at `apps/playground/src/routes/<section>/<name>.tsx`
   and an entry in that section's `items` in `apps/playground/src/catalog.ts`;
   the header, sidebar and overview are generated from the catalog. For a
   live "Usage" demo, declare its controls with `defineControls` and spread
   `searchOptionsFor(CONTROLS)` into the route, as `routes/ui/button.tsx` does.
5. Run `pnpm changeset`.

## Adding a package

1. **Copy an existing package.** `packages/utils` is the smallest. Copy
   `package.json`, `tsconfig.json`, `vitest.config.ts` and `src/index.ts` into
   `packages/<name>/`.
2. **Update `package.json`.** Change `name` (`@hackert-ui/<name>`),
   `description`, `keywords`, `homepage` and `repository.directory`. Reset
   `version` to `0.0.0`. Keep `exports`, `publishConfig` (including
   `"access": "public"`), `files` and `scripts` as they are.
3. **Declare dependencies by how they should ship.** The build bundles
   anything that is not a runtime dependency.
   - `react` and other `@hackert-ui/*` packages go in **`peerDependencies`**,
     plus the same package in **`devDependencies`** as `workspace:*` so it
     resolves inside the repo. Internal peers use `">=0.0.0 <1.0.0"`, not
     `"^0.0.0"`: a caret on `0.x` makes Changesets bump the dependent to a
     major on every minor of the peer.
   - Third-party runtime libraries go in **`dependencies`**.
4. **Install and verify.** Run `pnpm install` to link the package and update
   `pnpm-lock.yaml`, then commit the lockfile. CI installs with
   `--frozen-lockfile`.
5. **Showcase it.** Add `"@hackert-ui/<name>": "workspace:*"` to
   `apps/playground/package.json`, then add a section to
   `apps/playground/src/catalog.ts` and a matching
   `routes/<section>/route.tsx` layout, `index.tsx` redirect and pages.
6. **Smoke-test the published build.** `test:published` packs every directory
   under `packages/` automatically. Also import and assert on at least one
   export in the smoke script inside `scripts/verify-published-packages.mjs`.
7. Add the package to the table at the top of this README, then run
   `pnpm changeset` and `pnpm verify`.

## Verifying

```sh
pnpm verify
```

This runs, in order: `lint` → `typecheck` → `test` → `build` →
`test:published`. CI (`.github/workflows/ci.yml`) runs the same steps on every
push and pull request.

`test:published` matters most for a library. It packs every package the way
`pnpm publish` would, installs the tarballs into a throwaway project outside
the workspace, and renders them through `react-dom/server`. A broken `exports`
map or a missing peer dependency fails here, not in a consuming project.

## Releasing

[Changesets](https://github.com/changesets/changesets) handles versioning;
publishing happens only when you publish a GitHub Release.

1. With each change, run `pnpm changeset`, pick the bump (patch, minor or
   major) and describe it. Commit the file it creates.
2. When that lands on `main`, the **Version** workflow opens a
   "chore: version packages" PR that bumps every package to the same new
   version and writes the changelogs. Merge it when you want to release.
3. Publish a GitHub Release whose tag is `v<new version>`, for example:

   ```sh
   gh release create v0.2.1 --target main --generate-notes
   ```

4. The **Publish** workflow checks that the tag matches the package version
   and that the version is not already on npm, runs `pnpm verify`, and
   publishes every package to npm with provenance.

npm never accepts a version twice, even after deprecating or unpublishing it.
0.2.0 is taken by a build published by mistake, so the 0.2 line starts at 0.2.1.

Publishing needs the `NPM_TOKEN` repository secret and a public repository
(npm only accepts provenance from public repos). Consumers install with any
npm-compatible client: `pnpm add`, `npm install`, `yarn add` or `bun add`.

## Deploying the playground

The playground deploys to Vercel from `apps/playground`. `apps/playground/vercel.json` holds
the install and build commands, the output directory, and a catch-all rewrite
that keeps deep links working with the client-side router. Vercel checks the
filesystem before rewriting, so hashed assets still serve normally.

Point a Vercel project at this repo and set **Root Directory** to
`apps/playground`. pnpm still installs the whole workspace from there, and the
playground imports the workspace packages from source, so they need no
separate build. Set the project's Node version to
22.18 or newer, or 24.11 or newer. `engine-strict=true` makes any other version
fail the install. Everything else lives in `vercel.json`.

## License

MIT
