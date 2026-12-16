# astrocf

An Astro v7 site on Cloudflare Workers using the next-generation stack:

- `@astrojs/cloudflare` v15 (on `@cloudflare/vite-plugin` v2)
- Vite+ (`vp`) for format, lint, type check and git hooks
- Cloudflare `cf` CLI v1 for deploys (successor to `wrangler`)

Agents and contributors: see [AGENTS.md](AGENTS.md).

Some dependency versions are intentionally held back:

- TypeScript is pinned to v6 until Astro's type-checking and editor tooling (`@astrojs/check`, Volar) supports TS 7 (pending as of Dec 2026). TS 7.0 lacks the programmatic API and content mappers that full Astro support requires; both ship in TS 7.1.
- `@types/node` stays on the major version of the `engines.node` floor (v22).

You can use this workspace as a template for new projects.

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

The first deploy creates a KV namespace for the adapter's default `SESSION` binding.

To remove the deploy:

- run `pnpm exec cf workers delete astrocf` (add `--dry-run` to preview)
- delete the session KV namespace

## References

- Astro Docs: https://docs.astro.build
- Astro Cloudflare Adapter: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
- Cloudflare `cf` CLI: https://developers.cloudflare.com/cf/
- Vite+ Docs: local version at `node_modules/vite-plus/docs`; or https://viteplus.dev/guide/

## License

[MIT](LICENSE)
