import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';
import { fieldErrors, readCredentials, startSession } from '#lib/server/auth.js';
import { safeRedirect } from '#lib/server/redirect.js';

export function load({ locals, url }) {
	if (locals.user) redirect(303, safeRedirect(url.searchParams.get('redirectTo')));

	return { redirectTo: url.searchParams.get('redirectTo') ?? '' };
}

export const actions = {
	default: async ({ request, cookies, fetch }) => {
		const data = await request.formData();
		const { email, password } = readCredentials(data);
		const redirectTo = String(data.get('redirectTo') ?? '');

		const signup = await api('/api/auth/signup', {
			method: 'POST',
			body: { email, password },
			fetch
		});

		if (signup.status === 409) {
			return fail(409, {
				email,
				error: 'An account with this email already exists.',
				fieldErrors: { email: 'An account with this email already exists.' }
			});
		}
		if (signup.status === 400) {
			return fail(400, {
				email,
				error: 'Check the highlighted fields.',
				fieldErrors: fieldErrors(signup.data?.details)
			});
		}
		if (!signup.ok) {
			return fail(signup.status, {
				email,
				error: signup.data?.error ?? 'Something went wrong. Try again.'
			});
		}

		// The account exists, so log straight in
		const login = await startSession({ email, password, cookies, fetch });
		if (!login.ok) redirect(303, '/login');

		redirect(303, safeRedirect(redirectTo));
	}
};
