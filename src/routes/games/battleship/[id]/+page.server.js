import { error, fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

const loginUrl = (url) => `/login?redirectTo=${encodeURIComponent(url.pathname)}`;

export async function load({ params, locals, url, fetch }) {
	const res = await api(`/api/games/${encodeURIComponent(params.id)}`, {
		token: locals.token,
		fetch
	});

	if (res.ok) return { game: res.data.game };

	// Visitors who are not logged in may only view a finished game, so send them to log in
	if (res.status === 401) redirect(303, loginUrl(url));
	if (res.status === 404) error(404, 'We could not find that game.');
	if (res.status === 403) error(403, 'This game is in progress and you are not one of its players.');

	error(res.status, res.data?.error ?? 'The game could not be loaded.');
}

export const actions = {
	fire: async ({ request, params, locals, url, fetch }) => {
		if (!locals.user) redirect(303, loginUrl(url));

		const data = await request.formData();
		const x = Number(data.get('x'));
		const y = Number(data.get('y'));

		const res = await api(`/api/games/${encodeURIComponent(params.id)}/shots`, {
			method: 'POST',
			token: locals.token,
			body: { x, y },
			fetch
		});

		if (!res.ok) return fail(res.status, { error: res.data?.error ?? 'Your shot could not be fired.' });

		return { shot: res.data.shot };
	},

	join: async ({ params, locals, url, fetch }) => {
		if (!locals.user) redirect(303, loginUrl(url));

		const res = await api(`/api/games/${encodeURIComponent(params.id)}/players`, {
			method: 'POST',
			token: locals.token,
			fetch
		});

		if (!res.ok) return fail(res.status, { error: res.data?.error ?? 'You could not join that game.' });

		return { joined: true };
	}
};
