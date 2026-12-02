<script>
	import { page } from '$app/state';

	let { user } = $props();

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/crossword', label: 'Crossword' },
		{ href: '/2048', label: '2048' },
		{ href: '/games/battleship', label: 'Battleship' },
		{ href: '/about', label: 'About' },
		{ href: '/contact', label: 'Contact' }
	];

	const accountLinks = [
		{ href: '/login', label: 'Log in' },
		{ href: '/register', label: 'Register' }
	];

	const username = $derived(user?.email.split('@')[0]);

	// Games live under /games/battleship, so the link stays marked for every page in it
	const current = (href) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
</script>

<nav class="site-nav" aria-label="Main">
	<a class="brand" href="/">
		<img src="/images/logo.svg" alt="" width="32" height="32" />
		<span>Side Quest &middot; Zekai Chen</span>
	</a>

	<ul role="list">
		{#each links as { href, label } (href)}
			<li>
				<a {href} aria-current={current(href) ? 'page' : undefined}>{label}</a>
			</li>
		{/each}
	</ul>

	<ul class="account" role="list" aria-label="Account">
		{#if user}
			<li class="signed-in">Signed in as <strong>{username}</strong></li>
			<li>
				<form method="POST" action="/logout">
					<button type="submit">Log out</button>
				</form>
			</li>
		{:else}
			{#each accountLinks as { href, label } (href)}
				<li>
					<a {href} aria-current={current(href) ? 'page' : undefined}>{label}</a>
				</li>
			{/each}
		{/if}
	</ul>
</nav>

<style>
	.site-nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-1) var(--space-4);
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-1) var(--space-3);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		margin-right: auto;
		gap: var(--space-2);
		min-height: var(--tap-target);
		color: var(--color-text);
		font-size: var(--text-lg);
		font-weight: 800;
		letter-spacing: -0.02em;
		text-decoration: none;
	}

	.brand:hover {
		color: var(--color-accent);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	ul a,
	button {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: var(--tap-target);
		min-width: var(--tap-target);
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius-pill);
		background-color: transparent;
		color: var(--color-text);
		font: inherit;
		font-weight: 700;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color var(--transition),
			color var(--transition);
	}

	ul a:hover,
	button:hover {
		background-color: var(--color-paper-alt);
		color: var(--color-accent);
	}

	ul a[aria-current='page'] {
		background-color: var(--color-accent);
		color: var(--color-on-accent);
	}

	ul a[aria-current='page']:focus-visible {
		outline-color: var(--color-ink);
	}

	.account {
		padding-left: var(--space-3);
		border-left: 2px solid var(--color-border);
	}

	.signed-in {
		padding: 0 var(--space-2);
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}

	.signed-in strong {
		color: var(--color-text);
	}

	form {
		margin: 0;
	}

	@media (max-width: 600px) {
		.site-nav {
			padding: var(--space-1) var(--space-2);
		}

		.brand {
			flex-basis: 100%;
			justify-content: center;
		}

		ul {
			flex-basis: 100%;
			justify-content: center;
		}

		.account {
			padding-left: 0;
			border-left: 0;
			border-top: 2px solid var(--color-border);
		}

		ul a,
		button {
			padding: 0 var(--space-2);
			font-size: var(--text-sm);
		}
	}
</style>
