import { dev } from '$app/env';

export const SESSION_COOKIE = 'session';

/** Options for the cookie that holds the session token. JavaScript in the page cannot read it. */
export function sessionCookieOptions(expires) {
	return {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		expires: expires ? new Date(expires) : undefined
	};
}
