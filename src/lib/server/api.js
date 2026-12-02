import { API_URL } from '$app/env/private';

const TIMEOUT_MS = 30_000;

/**
 * Calls the Battleship API. This only ever runs on the SvelteKit server, so the browser
 * never talks to the API directly and the session token never reaches client code.
 *
 * Always resolves to { ok, status, data }: a network failure or a timeout comes back as
 * status 503 instead of throwing, so callers can show an error message.
 */
export async function api(path, { method = 'GET', body, token, fetch: fetcher = fetch } = {}) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	if (token) headers.Authorization = `Bearer ${token}`;

	try {
		const res = await fetcher(`${API_URL}${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: AbortSignal.timeout(TIMEOUT_MS)
		});

		const data = await res.json().catch(() => null);
		return { ok: res.ok, status: res.status, data };
	} catch {
		return {
			ok: false,
			status: 503,
			data: { error: 'The game server did not answer. It may be waking up, so try again in a moment.' }
		};
	}
}
