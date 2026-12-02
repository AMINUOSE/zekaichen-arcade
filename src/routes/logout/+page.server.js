import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';
import { SESSION_COOKIE } from '#lib/server/session.js';

// Logging out is a form post, so a stray link or a prefetch can never log someone out
export function load() {
	redirect(303, '/');
}

export const actions = {
	default: async ({ locals, cookies, fetch }) => {
		if (locals.token) await api('/api/auth/logout', { method: 'POST', token: locals.token, fetch });

		cookies.delete(SESSION_COOKIE, { path: '/' });
		redirect(303, '/');
	}
};
