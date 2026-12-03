# astrocf

An Astro v7 site on Cloudflare Workers using the next-generation stack:

- `@astrojs/cloudflare` v15 (beta; adds support for `@cloudflare/vite-plugin` v2 RC)
- Vite+ (`vp`) for format, lint, type check and git hooks
- Cloudflare `cf` CLI (v1 RC) for deploys (successor to `wrangler`)

Everything on the Cloudflare side is currently pre-release (as of 2026-12-03).

Agents and contributors: see [AGENTS.md](AGENTS.md).

## Start

```sh
pnpm install
pnpm astro dev --background   # http://localhost:4321 , on-demand route at /api/health
pnpm astro dev stop
```

## Commands

```sh
pnpm vp run check     # vite override guard, format, lint, .ts + .astro type checks
pnpm vp run build     # → .cloudflare/output/v1
pnpm vp run preview   # serve the build in workerd
```

## Deploy

Put `CLOUDFLARE_ACCOUNT_ID` in `.env` (not committed); `cf` will read from there.

```sh
pnpm exec cf auth login       # once per machine
pnpm vp run deploy:dry        # build + checks, uploads nothing
pnpm vp run deploy            # astro build && cf deploy --prebuilt
```

The first deploy creates a KV namespace for the adapter's default `SESSION` binding.

To remove the deploy:

- run `pnpm exec cf workers delete astrocf` (add `--dry-run` to preview)
- delete the session KV namespace

## License

[MIT](LICENSE)
