/**
 * Guard for the `vite` → `@voidzero-dev/vite-plus-core` override in `pnpm-workspace.yaml`.
 *
 * @remarks
 * pnpm overrides replace every declared `vite` range in the dependency tree. If Vite+'s bundled
 * Vite falls behind a range that Astro (or `@astrojs/cloudflare`, `@cloudflare/vite-plugin`,
 * ...) declares, install and build still succeed with no warning. This script makes
 * that mismatch fail loudly.
 *
 * It checks every installed package that declares `vite` in `dependencies` or
 * `peerDependencies` against the upstream Vite version the core bundles
 * (`bundledVersions.vite` in its `package.json`). Exits 1 on a mismatch, with the fix
 * options and a pointer to the docs.
 *
 * Run with `pnpm vpx scripts/check-vite-override.ts`. It is also part of `pnpm check`.
 *
 * @see docs/dependencies.md ("Vite override")
 *
 * @module
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import semver from 'semver'

interface Manifest {
	name: string
	version: string
	dependencies?: Record<string, string>
	peerDependencies?: Record<string, string>
	bundledVersions?: Record<string, string>
}

const CORE = '@voidzero-dev/vite-plus-core'

/** where the override, its caveat, and the upgrade/revert steps are documented */
const DOCS = 'docs/dependencies.md#vite-override'

/**
 * Print the problem, the fix options, and where the docs are, then exit 1.
 *
 * @param problem - lines describing what is wrong
 */
function fail(problem: string[]): never {
	console.error(
		[
			...problem,
			'',
			'Fix (pick one):',
			'  1. Upgrade Vite+ to a release whose core bundles a matching Vite: bump `vite-plus` and the',
			'     `vite` core alias together in the pnpm-workspace.yaml catalog, then run:',
			'       pnpm install && pnpm check',
			'  2. Revert the override until one ships: delete the `vite:` catalog entry and the',
			'     `overrides:` block from pnpm-workspace.yaml, then run `pnpm install`.',
			'',
			`Details: ${DOCS}`,
		].join('\n'),
	)
	process.exit(1)
}
const root = process.cwd()
const readJson = (path: string): Manifest => JSON.parse(readFileSync(path, 'utf8'))

// the `vite` that Astro actually loads
const astroRequire = createRequire(
	createRequire(join(root, 'package.json')).resolve('astro/package.json'),
)
const vite = readJson(astroRequire.resolve('vite/package.json'))

if (vite.name !== CORE) {
	console.log(
		`vite override not active (astro uses ${vite.name}@${vite.version}); nothing to check.`,
	)
	process.exit(0)
}

const bundled = vite.bundledVersions?.['vite']
if (!bundled) {
	fail([
		`✗ ${CORE}@${vite.version} has no bundledVersions.vite in its package.json; cannot verify ranges.`,
	])
}

interface LsNode {
	path?: string
	dependencies?: Record<string, LsNode>
	devDependencies?: Record<string, LsNode>
	optionalDependencies?: Record<string, LsNode>
}

/**
 * Package dirs in the installed dependency graph, per `pnpm ls` (not a scan of
 * node_modules/.pnpm, which can hold orphans from earlier installs).
 */
function installedPackageDirs(): Set<string> {
	const json = execFileSync('pnpm', ['ls', '--depth', 'Infinity', '--json'], {
		cwd: root,
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024,
	})
	const dirs = new Set<string>()
	const walk = (node: LsNode): void => {
		for (const deps of [node.dependencies, node.devDependencies, node.optionalDependencies]) {
			for (const child of Object.values(deps ?? {})) {
				if (child.path && !dirs.has(child.path)) dirs.add(child.path)
				walk(child)
			}
		}
	}
	for (const project of JSON.parse(json) as LsNode[]) walk(project)
	return dirs
}

const seen = new Set<string>()
const failures: string[] = []
let checked = 0

for (const dir of installedPackageDirs()) {
	if (!existsSync(join(dir, 'package.json'))) continue
	const pkg = readJson(join(dir, 'package.json'))
	const id = `${pkg.name}@${pkg.version}`
	if (seen.has(id)) continue
	seen.add(id)

	const range = pkg.dependencies?.['vite'] ?? pkg.peerDependencies?.['vite']
	// skip aliases (`npm:...`) such as vite-plus's own dependency on its core
	if (!range || range.startsWith('npm:') || range.startsWith('catalog:')) continue

	checked++
	if (!semver.satisfies(bundled, range, { includePrerelease: true })) {
		failures.push(`  ${id} requires vite "${range}"`)
	}
}

if (failures.length > 0) {
	fail([
		`✗ vite override: ${CORE}@${vite.version} bundles vite ${bundled}, which is outside the range of:`,
		...failures,
		'',
		'Why there was no earlier warning: pnpm-workspace.yaml overrides `vite` for every package, so',
		'pnpm installs the Vite+ core whatever range a package declares (and the build may still pass).',
	])
}

console.log(
	`vite override OK: ${CORE}@${vite.version} (vite ${bundled}) satisfies ${checked} declared vite ranges.`,
)
