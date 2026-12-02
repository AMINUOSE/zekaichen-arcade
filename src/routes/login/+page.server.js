import { fail, redirect } from '@sveltejs/kit';
import { readCredentials, startSession } from '#lib/server/auth.js';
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

		const res = await startSession({ email, password, cookies, fetch });

		if (res.status === 401) {
			return fail(401, { email, error: 'That email and password do not match an account.' });
		}
		if (res.status === 400) {
			return fail(400, { email, error: 'Enter your email address and your password.' });
		}
		if (!res.ok) {
			return fail(res.status, { email, error: res.data?.error ?? 'Something went wrong. Try again.' });
		}

		redirect(303, safeRedirect(redirectTo));
	}
};
