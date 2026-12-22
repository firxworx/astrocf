# astrocf

An Astro v7 site on Cloudflare Workers using the next-generation stack:

- `@astrojs/cloudflare` v15 (on `@cloudflare/vite-plugin` v2)
- Vite+ (`vp`) for format, lint, type check, and git hooks
- Cloudflare `cf` CLI v1 for deploys (successor to `wrangler`)
- Playwright for smoke tests and screenshots

Agents and contributors: see [AGENTS.md](AGENTS.md).

You can use this workspace as a template for new projects.

## Dependency Decisions

Dependencies are current as of **Dec 2026** (when `cf` v1 became generally available).

TypeScript and `@types/node` are intentionally held back:

- TypeScript is held on v6 until Astro's TS 7 support settles (as of **Dec 2026**, TS 7.1 is out but Astro's side is still experimental). `astro check` does not run on TS 7; its replacement is `tsc --noEmit --runExternalCode` with `@astrojs/ts-content-mapper`. Before switching, check that:
  - Astro VS Code extension supports TS 7 ([withastro/astro#17852](https://github.com/withastro/astro/pull/17852))
  - `vp check` accepts `contentMappers` in `tsconfig.json` ([voidzero-dev/vite-plus#3476](https://github.com/voidzero-dev/vite-plus/issues/3476)). Until then it needs `TSRS_LINT_RUN_EXTERNAL_CODE=1` in the environment. The Astro PR above also adds `contentMappers` to Astro's tsconfig presets, so this may come up on TS 6 too.
- `@types/node` stays on the major version of the `engines.node` floor (v26, active LTS).

Vite+ 1.11+ formats `.astro` files natively, so `@astrojs/compiler-rs` no longer needs to be listed as a dev dependency.

If you add MDX, set `fmt.astro: true` in `vite.config.ts` to format Astro code blocks inside `.mdx` files. Those blocks still go through the legacy Prettier plugin, which needs `@astrojs/compiler-rs`. pnpm normally supplies Astro's own copy; if formatting fails with "Cannot find package", add it with `pnpm add -D @astrojs/compiler-rs`.

## Start

```sh
pnpm install
pnpm astro dev --background   # http://localhost:4321 (on-demand route at: /api/health)
pnpm astro dev stop
```

## Commands

```sh
pnpm check       # vite override guard, format, lint, .ts + .astro type checks
pnpm check:fix   # same, applying format and lint fixes
pnpm build       # → .cloudflare/output/v1
pnpm preview     # serve the build in workerd
pnpm test:e2e    # build, then run Playwright smoke tests against it
```

The tests need a browser, installed once per machine: `pnpm exec playwright install chromium`.

## Deploy

Put `CLOUDFLARE_ACCOUNT_ID` in `.env` (not committed); `cf` will read from there.

```sh
pnpm exec cf auth login       # once per machine
pnpm deploy:dry               # build + checks, uploads nothing
pnpm deploy:prod              # astro build && cf deploy --prebuilt
```

The Astro Cloudflare adapter's default configuration registers `SESSION` (KV), `IMAGES` (Cloudflare Images), and `ASSETS` bindings.

The first deploy will create the KV namespace for `SESSION`. If you don't need Astro sessions, set `session: false` in `astro.config.ts` to drop the binding.

To remove the deploy:

- run `pnpm exec cf workers delete astrocf` (add `--dry-run` to preview)
- delete the session KV namespace

## References

- Astro Docs: https://docs.astro.build
- Astro Cloudflare Adapter: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
- Cloudflare `cf` CLI: https://developers.cloudflare.com/cf/
- Vite+ Docs: local version at `node_modules/vite-plus/docs`; or https://viteplus.dev/guide/
- Playwright: https://playwright.dev/docs/intro

## License

[MIT](LICENSE)
