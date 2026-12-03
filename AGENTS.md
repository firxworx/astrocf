# AGENTS

Astro on Cloudflare Workers with `@astrojs/cloudflare` v15 (beta with `@cloudflare/vite-plugin` v2), Vite+ (`vp`) for the toolchain, and the `cf` CLI for deploys (`wrangler` successor).

The Cloudflare side is currently beta or RC so expect churn.

## Responsibility

| Concern                               | Tool  | Config                              |
| ------------------------------------- | ----- | ----------------------------------- |
| dev server, build, preview, routing   | Astro | `astro.config.ts`                   |
| Worker name, compat date, bindings    | `cf`  | `cloudflare.config.ts`              |
| deploy, Cloudflare account            | `cf`  | `.env` (`CLOUDFLARE_ACCOUNT_ID`)    |
| format, lint, `.ts` type check, hooks | Vite+ | `vite.config.ts` (tool config only) |
| `.astro` type check                   | Astro | `astro check` (via `vp run check`)  |
| dependency versions, `vite` override  | pnpm  | `pnpm-workspace.yaml` (catalog)     |

## Rules

- **Every dependency version lives in the pnpm catalog** (`pnpm-workspace.yaml`). `package.json` only ever says `catalog:`. `catalogMode: strict` makes `pnpm add <pkg>` / `pnpm add -D <pkg>` write the catalog entry for you. To upgrade, change the version in the catalog and run `pnpm install`.
- **Astro ignores `vite.config.ts`** (it uses `configFile: false`). Put Vite plugins and build options in `astro.config.ts` under `vite:`. Only Vite+ tool blocks (`fmt`, `lint`, `staged`, `test`, `run`) belong in `vite.config.ts`.
- **Do not use `pnpm vp dev` / `pnpm vp build` / `pnpm vp preview`.** Those built-ins start plain Vite and bypass Astro. Use `pnpm vp run dev|build|preview`, which run the `astro` scripts.
- **Do not import from `vite-plus`** in app code or `astro.config.ts`. Import Vite types from `vite`.
- **Keep at least one on-demand route** (`export const prerender = false`, currently `src/pages/api/health.ts`). Without one, Astro builds no Worker.
- **Adapter 15 reads only `cloudflare.config.ts`.** It has no `configPath` option and refuses `wrangler.json(c)`/`wrangler.toml`. Don't add a Wrangler config.
- **TypeScript is `astro/tsconfigs/strictest`.** Fix code to pass it rather than relaxing options. If one option is truly unworkable, raise it with the repo owner first.
- **Never run `cf deploy` (or `pnpm vp run deploy`) or any Cloudflare teardown.** The repo owner deploys. Local builds, previews and `pnpm vp run deploy:dry` are fine.
- `.cloudflare/` (build output and local state), `.astro/`, `dist/` and `.env` are generated or local. Never commit them.

## Vite override

`pnpm-workspace.yaml` overrides `vite` with Vite+'s core (`@voidzero-dev/vite-plus-core`) for the whole dependency tree, Astro included, so there is one Vite.

**Caveat:** the override hides version mismatches. If the Vite that Vite+ bundles falls outside a range that Astro, the adapter or the Cloudflare plugin declares, install and build still pass with no warning. `scripts/check-vite-override.ts` (part of `pnpm vp run check`) is the only thing that catches it. Never remove that step while the override exists, and never "fix" a failure by editing the check.

- **Upgrading Vite+:** bump `vite-plus` and the `vite` core alias together in the catalog. They must be the same release pair. Then run `pnpm install && pnpm vp run check`. Or use the global CLI: run `vp upgrade`, then `vp migrate`. That is the only place a global `vp` is used.
- **Reverting:** delete the `vite:` catalog entry and the `overrides:` block, then run `pnpm install`.

## Commands

Always use the package-local CLIs through pnpm (`pnpm vp`, `pnpm astro`, `pnpm exec cf`), in commands and in docs. Never use bare `vp`, `astro` or `cf`; a global `cf` may be a different version.

```bash
pnpm install                     # install deps (pnpm pinned via devEngines) + git hooks
pnpm astro dev --background      # dev server (see below)
pnpm vp run build                # astro build → .cloudflare/output/v1
pnpm vp run preview              # astro preview (workerd)
pnpm vp run check                # astro sync → vite override guard → vp check → astro check  (full validation)
pnpm vp check --fix              # format + lint + .ts type check only (fast; what the pre-commit hook runs)
pnpm vp run deploy:dry           # build + cf deploy --prebuilt --dry-run (no upload)
pnpm exec cf ...                 # cf CLI (find commands with `pnpm exec cf cli search "<task>"`)
```

The pre-commit hook (`.vite-hooks/pre-commit`) runs `vp staged`, which runs `vp check --fix` on staged files. The `prepare` script (`vp config`) installs it on `pnpm install`. To bypass it once, use `git commit --no-verify`.

## Code Style

- `vp check` enforces formatting and lint (oxfmt with tabs, single quotes and no semicolons except where ASI needs one), so don't hand-format.
- Write doc comments in TSDoc: `/** ... */` with `@param name - description`, `@returns`, `@remarks` and `@see`.
- Give a module a file-level TSDoc comment ending in `@module` only when it helps. That means config files and scripts whose purpose or caveats aren't obvious from the code. Typical Astro pages and components don't need one.

## Development

Start the dev server in background mode:

```bash
pnpm astro dev --background
```

Manage it with `pnpm astro dev stop`, `pnpm astro dev status` and `pnpm astro dev logs`. Stop the server at the end of a session.

## Review Checklist

- [ ] `pnpm vp run check` passes (vite override guard, format, lint, `.ts` and `.astro` type checks).
- [ ] `pnpm vp run build` succeeds.
- [ ] No version ranges in `package.json`; every dependency is `catalog:`.
- [ ] README.md (keep it short) and this file are updated when tooling or workflow changes.

## Documentation

- Astro: https://docs.astro.build
- `@astrojs/cloudflare` v15 (beta): https://docs.astro.build/en/guides/integrations-guide/cloudflare/ (the beta may differ from these docs)
- `cf`: https://developers.cloudflare.com/cf/. Use `pnpm exec cf docs search "<question>"`. Keep `cf cli search` / `cf docs search` queries anonymous, with no names or IDs.
- Vite+: local docs at `node_modules/vite-plus/docs`, or https://viteplus.dev/guide/
