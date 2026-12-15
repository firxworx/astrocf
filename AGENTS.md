# AGENTS

Astro 7 on Cloudflare Workers: `@astrojs/cloudflare` v15, Vite+ (`vp`) for format, lint, type check and git hooks, and the `cf` CLI for deploys.

## Commands

Run workflows as package scripts: `pnpm <script>`. Run other tools through pnpm (`pnpm astro …`, `pnpm exec cf …`), never as bare global `astro`, `cf` or `vp`.

```bash
pnpm install                  # deps + git hooks
pnpm astro dev --background   # dev server; also `stop`, `status`, `logs`. Stop it at the end of a session.
pnpm check                    # full validation: astro sync, vite override guard, vp check, astro check
pnpm check:fix                # same, with format and lint fixes applied
pnpm build                    # → .cloudflare/output/v1
pnpm preview                  # serve the build in workerd
pnpm deploy:dry               # build + cf deploy --dry-run (uploads nothing)
```

The pre-commit hook runs `vp staged` (`vp check --fix` on staged files).

## Rules

- **Never deploy** (`pnpm deploy:prod`, `cf deploy`) or tear down anything on Cloudflare. The repo owner deploys.
- **Dependency versions live in the pnpm catalog** (`pnpm-workspace.yaml`); `package.json` only says `catalog:`. `pnpm add` writes the entry.
- **Astro ignores `vite.config.ts`.** It only holds Vite+ tool config (`fmt`, `lint`, `staged`). Vite plugins and build options go in `astro.config.ts` under `vite:`.
- **Don't run `vp dev`, `vp build` or `vp preview`.** Those are Vite+ built-ins that start plain Vite and bypass Astro.
- **Don't import from `vite-plus`** outside `vite.config.ts`. Import Vite types from `vite`.
- **Keep at least one on-demand route** (`export const prerender = false`, currently `src/pages/api/health.ts`), or Astro builds no Worker.
- **Cloudflare config is `cloudflare.config.ts` only.** Don't add a Wrangler config; the adapter refuses it.
- **TypeScript is `astro/tsconfigs/strictest`.** Fix the code instead of relaxing options. Raise any option that is truly unworkable with the repo owner.
- Write doc comments in TSDoc. Add a file-level `@module` comment only where the purpose isn't obvious (config files, scripts).

## Vite override

`pnpm-workspace.yaml` overrides `vite` with Vite+'s core (`@voidzero-dev/vite-plus-core`) across the whole tree, so there is one Vite. The override hides version-range mismatches. `scripts/check-vite-override.ts` (run as part of `pnpm check`) catches them: never remove it while the override exists, and never make a failure pass by editing the check.

- **Upgrading Vite+:** bump `vite-plus` and the `vite` core alias together. They are pinned exactly and must be the same release pair. Then run `pnpm install && pnpm check`.
- **Reverting:** delete the `vite:` catalog entry and the `overrides:` block, then run `pnpm install`.

## Before finishing

- `pnpm check` and `pnpm build` pass.
- Update `README.md` (keep it short) and this file when tooling or workflow changes.

## Docs

- Astro: https://docs.astro.build; adapter: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
- `cf`: https://developers.cloudflare.com/cf/, or `pnpm exec cf docs search "<question>"` and `pnpm exec cf cli search "<task>"`. Keep queries anonymous (no names or IDs).
- Vite+: `node_modules/vite-plus/docs` or https://viteplus.dev/guide/
