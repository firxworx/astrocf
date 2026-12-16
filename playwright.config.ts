/**
 * Playwright config for `pnpm test:e2e`: builds the site and tests it in workerd via `astro preview`.
 *
 * @remarks
 * `--ignore-lock` is required. Astro detects AI agents and moves `astro preview` to the background,
 * so the command would exit and Playwright would report that its server died. The flag keeps it in
 * the foreground.
 *
 * @module
 */
import { defineConfig, devices } from '@playwright/test'

/** not Astro's default 4321, so the tests can run while a dev server is up */
const port = 4329
const baseURL = `http://localhost:${port}`

export default defineConfig({
	testDir: 'e2e',
	reporter: 'list',
	use: {
		baseURL,
		trace: 'retain-on-failure',
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: `pnpm build && pnpm astro preview --port ${port} --ignore-lock`,
		url: `${baseURL}/api/health`,
		// always test a fresh build
		reuseExistingServer: false,
		timeout: 120_000,
	},
})
