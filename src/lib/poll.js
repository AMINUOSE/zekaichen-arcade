export const POLL_INTERVAL_MS = 15_000;

/**
 * Calls `refresh` every 15 seconds while `shouldPoll()` is true and the tab is on screen.
 * Returns a function that stops the polling, so it can be returned from onMount.
 */
export function startPolling(shouldPoll, refresh, interval = POLL_INTERVAL_MS) {
	const timer = setInterval(() => {
		if (document.visibilityState === 'visible' && shouldPoll()) refresh();
	}, interval);

	return () => clearInterval(timer);
}
