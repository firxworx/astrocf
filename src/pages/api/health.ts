/**
 * On-demand health check, rendered by the Worker at request time.
 *
 * @module
 */
import type { APIRoute } from 'astro'

export const prerender = false

export const GET: APIRoute = () =>
	Response.json(
		{ status: 'ok', runtime: navigator.userAgent },
		{ headers: { 'cache-control': 'no-store' } },
	)
