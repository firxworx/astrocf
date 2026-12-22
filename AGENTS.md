# AGENTS

Astro 7 on Cloudflare Workers:

- `@astrojs/cloudflare` v15
- Vite+ (`vp`) for format, lint, type check, and git hooks
- `cf` CLI for deploys
- Playwright for smoke tests and screenshots

## Commands

Run workflows as package scripts: `pnpm <script>`. Run other tools through pnpm (`pnpm astro …`, `pnpm exec cf …`), never as bare global `astro`, `cf` or `vp`.

```bash
pnpm install                  # deps + git hooks
pnpm astro dev --background   # dev server; also `stop`, `status`, `logs`. Stop it at the end of a session.
pnpm check                    # full validation: astro sync, vite override guard, vp check, astro check
pnpm check:fix                # same, with format and lint fixes applied
pnpm build                    # → .cloudflare/output/v1
pnpm preview                  # serve the build in workerd
pnpm test:e2e                 # build, then Playwright smoke tests (e2e/) against it in workerd
pnpm deploy:dry               # build + cf deploy --dry-run (uploads nothing)
```

`pnpm test:e2e` and screenshots require Playwright's Chromium (installed once per machine, and again after a Playwright upgrade): `pnpm exec playwright install chromium`.

The pre-commit hook runs `vp staged` (`vp check --fix` on staged files).

## Rules

- **Do not list or read `docs/_*` directories unless asked.** They hold the repo owner's private working notes (gitignored), which may be outdated or drafts.
- **Never deploy** (`pnpm deploy:prod`, `cf deploy`) or tear down anything on Cloudflare. The repo owner deploys.
- **Dependency versions live in the pnpm catalog** (`pnpm-workspace.yaml`); `package.json` only says `catalog:`. `pnpm add` writes the entry.
- **Astro ignores `vite.config.ts`.** It only holds Vite+ tool config (`fmt`, `lint`, `staged`). Vite plugins and build options go in `astro.config.ts` under `vite:`.
- **Don't run `vp dev`, `vp build` or `vp preview`.** Those are Vite+ built-ins that start plain Vite and bypass Astro.
- **Don't import from `vite-plus`** outside `vite.config.ts`. Import Vite types from `vite`.
- **Keep at least one on-demand route** (`export const prerender = false`, currently `src/pages/api/health.ts`), or Astro builds no Worker.
- **Cloudflare config is `cloudflare.config.ts` only.** Don't add a Wrangler config; the adapter refuses it.
- **Keep `--ignore-lock` in `playwright.config.ts`.** Without it Astro backgrounds `astro preview` when an agent runs it, and Playwright loses its server.
- **Import Playwright tests from `@playwright/test`** and run them with `pnpm test:e2e`. `vp test` is Vitest, a separate runner.
- **TypeScript is `astro/tsconfigs/strictest`.** Fix the code instead of relaxing options. Raise any option that is truly unworkable with the repo owner.
- Write doc comments in TSDoc. Add a file-level `@module` comment only where the purpose isn't obvious (config files, scripts).

## Screenshots

To see how a page looks, start the dev server, capture it, and open the image:

```bash
pnpm exec playwright screenshot --full-page --viewport-size=1440,900 http://localhost:4321/ <file>.png
```

- Save images outside the repo or in `test-results/` (gitignored; each `pnpm test:e2e` run clears it).
- Useful flags: `--viewport-size=390,844` (mobile width), `--color-scheme=dark`, `--wait-for-selector=<selector>`.
- The dark pill at the bottom edge is Astro's dev toolbar, not the page. For a clean shot, capture the build instead: `pnpm build && pnpm astro preview --background`, then `pnpm astro preview stop`.

## Dependencies

- `vite` is overridden with Vite+'s core across the whole tree. `vite-plus` and the `vite` alias are pinned as a pair: bump them together.
- `scripts/check-vite-override.ts` (part of `pnpm check`) catches version mismatches the override hides. Never remove it while the override exists, or edit it to make a failure pass.
- TypeScript (v6) and `@types/node` (v26) are held back on purpose. Don't bump their majors.

Read [docs/dependencies.md](docs/dependencies.md) before adding, upgrading or removing a dependency, changing `pnpm-workspace.yaml`, adding MDX, or when the override check fails.

## Before finishing

- `pnpm check` and `pnpm test:e2e` pass (`test:e2e` runs `pnpm build` first).
- Update `README.md` (keep it short) and this file when tooling or workflow changes, and `docs/dependencies.md` when a dependency decision changes.

## Docs

Astro 7, its Cloudflare adapter, `cf` and Vite+ are recent and change quickly. Check the docs before relying on memory:

- Vite+: `node_modules/vite-plus/docs` (matches the installed version)
- `cf` and Cloudflare: `pnpm exec cf docs search "<question>"`, `pnpm exec cf cli search "<task>"`. Keep queries anonymous (no names or IDs).
- Astro Cloudflare adapter: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
