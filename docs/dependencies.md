# Dependencies

Read when: adding, upgrading or removing a dependency, changing `pnpm-workspace.yaml`, adding MDX, or when `scripts/check-vite-override.ts` fails.

## Vite override

`pnpm-workspace.yaml` overrides `vite` with Vite+'s core (`@voidzero-dev/vite-plus-core`) across the whole tree, so there is one Vite.

The override hides version-range mismatches. `scripts/check-vite-override.ts` (run as part of `pnpm check`) catches them: never remove it while the override exists, and never make a failure pass by editing the check.

- **Upgrading Vite+:** bump `vite-plus` and the `vite` core alias together. They are pinned exactly and must be the same release pair. Then run `pnpm install && pnpm check`.
- **Reverting:** delete the `vite:` catalog entry and the `overrides:` block, then run `pnpm install`.

## Version holds

Dependencies are current as of **Dec 2026** (when `cf` v1 became generally available).

TypeScript and `@types/node` are intentionally held back:

- TypeScript is held on v6 until Astro's TS 7 support settles (as of **Dec 2026**, TS 7.1 is out but Astro's side is still experimental). `astro check` does not run on TS 7; its replacement is `tsc --noEmit --runExternalCode` with `@astrojs/ts-content-mapper`. Before switching, check that:
  - Astro VS Code extension supports TS 7 ([withastro/astro#17852](https://github.com/withastro/astro/pull/17852))
  - `vp check` accepts `contentMappers` in `tsconfig.json` ([voidzero-dev/vite-plus#3476](https://github.com/voidzero-dev/vite-plus/issues/3476)). Until then it needs `TSRS_LINT_RUN_EXTERNAL_CODE=1` in the environment. The Astro PR above also adds `contentMappers` to Astro's tsconfig presets, so this may come up on TS 6 too.
- `@types/node` stays on the major version of the `engines.node` floor (v26, active LTS).

## Astro formatting

Vite+ 1.11+ formats `.astro` files natively, so `@astrojs/compiler-rs` no longer needs to be listed as a dev dependency.

If you add MDX, set `fmt.astro: true` in `vite.config.ts` to format Astro code blocks inside `.mdx` files. Those blocks still go through the legacy Prettier plugin, which needs `@astrojs/compiler-rs`. pnpm normally supplies Astro's own copy; if formatting fails with "Cannot find package", add it with `pnpm add -D @astrojs/compiler-rs`.
