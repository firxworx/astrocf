/**
 * Vite+ toolchain config for `vp check`, `vp fmt`, `vp lint` and `vp staged` (and `vp test` later).
 *
 * @remarks
 * Astro does NOT read this file. It creates its Vite server with `configFile: false` and owns
 * dev/build through `astro.config.ts`, so Vite plugins and build options belong there, under `vite:`.
 *
 * Astro still runs on Vite+'s Vite: `pnpm-workspace.yaml` overrides `vite` with
 * `@voidzero-dev/vite-plus-core` for the whole dependency tree.
 *
 * @see docs/dependencies.md ("Vite override")
 *
 * @module
 */
import { defineConfig } from 'vite-plus'

/** generated, vendored, or managed by other tools */
const ignorePatterns = ['dist/**', '.astro/**', '.cloudflare/**', '.wrangler/**', 'pnpm-lock.yaml']

export default defineConfig({
	staged: {
		'*': 'vp check --fix',
	},
	fmt: {
		useTabs: true,
		singleQuote: true,
		semi: false,
		// .astro files are formatted natively; `astro: true` is only for Astro code blocks in .mdx (see docs/dependencies.md)
		ignorePatterns,
	},
	lint: {
		ignorePatterns,
		// type-aware lint + type check for .ts files; .astro files are type checked by `astro check`
		options: { typeAware: true, typeCheck: true },
	},
})
