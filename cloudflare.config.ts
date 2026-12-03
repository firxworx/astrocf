import { defineConfig } from 'cf/config'

export default defineConfig({
	worker: {
		name: 'astrocf',
		compatibilityDate: '2026-11-23',
		compatibilityFlags: ['nodejs_als'],
	},
})
