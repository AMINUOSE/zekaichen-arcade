import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

const LIST_PATH = '/games/battleship';

function requireLogin(locals, url) {
	if (!locals.user) redirect(303, `/login?redirectTo=${encodeURIComponent(url.pathname)}`);
}

export async function load({ locals, url, fetch }) {
	requireLogin(locals, url);

	const res = await api('/api/games', { token: locals.token, fetch });

	// An error here is shown on the page, with a way to try again, instead of an error screen
	if (!res.ok) {
		return {
			open: [],
			mine: [],
			error: res.data?.error ?? 'The list of games could not be loaded.'
		};
	}

	return { open: res.data.open, mine: res.data.mine, error: null };
}

export const actions = {
	create: async ({ locals, url, fetch }) => {
		requireLogin(locals, url);

		const res = await api('/api/games', { method: 'POST', token: locals.token, fetch });
		if (!res.ok) return fail(res.status, { error: res.data?.error ?? 'The game could not be created.' });

		redirect(303, `${LIST_PATH}/${res.data.game.id}`);
	},

	join: async ({ request, locals, url, fetch }) => {
		requireLogin(locals, url);

		const id = String((await request.formData()).get('id') ?? '');
		const res = await api(`/api/games/${encodeURIComponent(id)}/players`, {
			method: 'POST',
			token: locals.token,
			fetch
		});

		if (!res.ok) {
			return fail(res.status, { error: res.data?.error ?? 'You could not join that game.', joinId: id });
		}

		redirect(303, `${LIST_PATH}/${id}`);
	}
};
