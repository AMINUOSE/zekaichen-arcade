/** A path on this site to send the visitor to, or the fallback if the given one is not safe. */
export function safeRedirect(path, fallback = '/games/battleship') {
	if (typeof path !== 'string') return fallback;
	// Only paths on this site: not "//evil.com" or "/\evil.com", and not a full URL
	return /^\/(?![/\\])/.test(path) ? path : fallback;
}
