import { api } from '#lib/server/api.js';
import { SESSION_COOKIE, sessionCookieOptions } from '#lib/server/session.js';

/** Turns the API's list of problems into { email: message, password: message }. */
export function fieldErrors(details = []) {
	const errors = {};
	for (const { field, message } of details) errors[field] ??= message;
	return errors;
}

/** Logs in through the API and puts the session token in a cookie. Returns the API result. */
export async function startSession({ email, password, cookies, fetch }) {
	const res = await api('/api/auth/login', { method: 'POST', body: { email, password }, fetch });

	if (res.ok) {
		cookies.set(SESSION_COOKIE, res.data.token, sessionCookieOptions(res.data.expiresAt));
	}

	return res;
}

export function readCredentials(formData) {
	return {
		email: String(formData.get('email') ?? '').trim(),
		password: String(formData.get('password') ?? '')
	};
}
