import { api } from '#lib/server/api.js';
import { SESSION_COOKIE } from '#lib/server/session.js';

/** Works out who is logged in before any page or form action runs. */
export async function handle({ event, resolve }) {
	event.locals.user = null;
	event.locals.token = null;

	const token = event.cookies.get(SESSION_COOKIE);

	if (token) {
		const res = await api('/api/auth/me', { token, fetch: event.fetch });

		if (res.ok) {
			event.locals.user = res.data.user;
			event.locals.token = token;
		} else if (res.status === 401) {
			// The session ended or expired, so the cookie is no use any more
			event.cookies.delete(SESSION_COOKIE, { path: '/' });
		}
	}

	return resolve(event);
}
