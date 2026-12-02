<script>
	import CellIcon from '#lib/components/battleship/CellIcon.svelte';

	const items = [
		{ state: 'water', text: 'Untouched' },
		{ state: 'ship', text: 'Your ship' },
		{ state: 'miss', text: 'Miss' },
		{ state: 'hit', text: 'Hit' },
		{ state: 'sunk', text: 'Sunk ship' }
	];
</script>

<ul aria-label="Key to the squares" role="list">
	{#each items as { state, text } (state)}
		<li>
			<span class="swatch {state}"><CellIcon {state} /></span>
			{text}
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-sm);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.swatch {
		display: inline-block;
		width: 1.6rem;
		padding: 0.2rem;
		border: 1px solid var(--bs-water-line);
		border-radius: 3px;
		background-color: var(--bs-water);
		color: var(--color-ink);
	}

	.ship {
		background-color: var(--bs-ship);
	}

	.hit {
		background-color: var(--bs-hit);
	}

	.sunk {
		background-color: var(--bs-sunk);
		color: var(--color-paper);
	}
</style>
