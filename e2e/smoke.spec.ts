import { expect, test } from '@playwright/test'

test('home page renders without errors', async ({ page }) => {
	const errors: string[] = []
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text())
	})
	page.on('pageerror', (error) => errors.push(error.message))

	const response = await page.goto('/')

	expect(response?.ok()).toBe(true)
	await expect(page).toHaveTitle(/\S/)
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
	expect(errors).toEqual([])
})

test('health route runs on demand in workerd', async ({ request }) => {
	const response = await request.get('/api/health')

	expect(response.ok()).toBe(true)
	expect(await response.json()).toEqual({ status: 'ok', runtime: 'Cloudflare-Workers' })
})
