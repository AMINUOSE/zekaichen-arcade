<script>
	import { onMount, tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { isGameComplete } from '@aminuose/arcade-core';
	import Button from '#lib/components/Button.svelte';
	import BoardGrid from '#lib/components/battleship/BoardGrid.svelte';
	import Legend from '#lib/components/battleship/Legend.svelte';
	import { describeShot, sunkShips } from '#lib/battleship.js';
	import { startPolling, POLL_INTERVAL_MS } from '#lib/poll.js';

	let { data, form } = $props();

	const game = $derived(data.game);
	const playing = $derived(game.you !== null);
	const opponent = $derived(playing ? game.players[1 - game.you] : null);
	const canFire = $derived(game.status === 'playing' && game.yourTurn);
	const canJoin = $derived(game.status === 'waiting' && game.you === null && data.user !== null);

	const yourSunk = $derived(playing ? sunkShips(game.yourBoard, true) : []);
	const enemySunk = $derived(playing ? sunkShips(game.opponentBoard, false) : []);
	const yourFleetDestroyed = $derived(playing && isGameComplete(game.yourBoard));

	const summary = $derived.by(() => {
		if (game.status === 'waiting') {
			return playing
				? 'Waiting for an opponent to join. Share this page or refresh later.'
				: `${game.players[0].username} is waiting for an opponent.`;
		}
		if (game.status === 'finished') {
			if (game.result === 'won') return 'You won! You sank the whole enemy fleet.';
			if (game.result === 'lost') return 'You lost. Your whole fleet was sunk.';
			return `Game over. ${game.players[game.winner].username} won.`;
		}
		if (canFire) return `Your turn. Pick a square on the enemy board to fire at.`;
		return `${opponent?.username ?? 'Your opponent'} is taking their turn. Refresh to see their move.`;
	});

	let fireForm;
	let fireX = $state('');
	let fireY = $state('');
	let firing = $state(false);
	let joining = $state(false);
	let refreshing = $state(false);

	async function fire(x, y) {
		fireX = x;
		fireY = y;
		await tick();
		fireForm.requestSubmit();
	}

	async function refresh() {
		if (refreshing) return;
		refreshing = true;
		await invalidateAll();
		refreshing = false;
	}

	// While you wait for the other player, check the server again without reloading the page
	const waiting = $derived(game.status !== 'finished' && !canFire);

	onMount(() => startPolling(() => waiting && !firing, refresh));

	const lastShot = $derived(form?.shot ? describeShot(form.shot) : '');
</script>

<svelte:head>
	<title>Battleship game | Side Quest</title>
	<meta name="description" content="A game of Battleship." />
</svelte:head>

<p class="back"><a href="/games/battleship">&larr; All games</a></p>

<h1>Battleship</h1>
<p class="versus">
	{#if playing}
		You vs <strong>{opponent?.username ?? 'an opponent to be found'}</strong>
	{:else}
		<strong>{game.players[0]?.username}</strong> vs <strong>{game.players[1]?.username ?? 'no one yet'}</strong>
	{/if}
</p>

<section class="status" class:over={game.status === 'finished'} aria-labelledby="status-title">
	<h2 id="status-title">
		{game.status === 'waiting' ? 'Waiting' : game.status === 'finished' ? 'Game over' : 'In progress'}
	</h2>
	<p class="summary" role="status">{summary}</p>

	<div class="actions">
		{#if canJoin}
			<form
				method="POST"
				action="?/join"
				use:enhance={() => {
					joining = true;
					return async ({ update }) => {
						await update();
						joining = false;
					};
				}}
			>
				<Button type="submit" disabled={joining}>{joining ? 'Joining…' : 'Join this game'}</Button>
			</form>
		{/if}

		{#if game.status !== 'finished'}
			<Button onclick={refresh} disabled={refreshing}>{refreshing ? 'Checking…' : 'Refresh the board'}</Button>
		{/if}
	</div>

	{#if waiting}
		<p class="poll">This page checks for new moves every {POLL_INTERVAL_MS / 1000} seconds.</p>
	{/if}
</section>

<div class="messages" role="status" aria-live="polite">
	{#if lastShot}<p class="shot">{lastShot}</p>{/if}
	{#if yourFleetDestroyed && game.status === 'finished'}<p>All five of your ships were sunk.</p>{/if}
</div>

{#if form?.error}
	<p class="alert" role="alert">{form.error}</p>
{/if}

<form
	bind:this={fireForm}
	method="POST"
	action="?/fire"
	hidden
	use:enhance={() => {
		firing = true;
		return async ({ update }) => {
			await update({ reset: false });
			firing = false;
		};
	}}
>
	<input type="hidden" name="x" value={fireX} />
	<input type="hidden" name="y" value={fireY} />
</form>

<div class="boards">
	{#if playing}
		<section aria-labelledby="enemy-title">
			<h2 id="enemy-title">Enemy waters</h2>
			<p class="caption">
				Ships sunk: {enemySunk.length} of 5{enemySunk.length ? ` (${enemySunk.join(', ')})` : ''}
			</p>
			<BoardGrid
				board={game.opponentBoard}
				label="Enemy waters"
				fireable={canFire}
				busy={firing}
				onfire={fire}
			/>
			{#if canFire}
				<p class="hint">Use the arrow keys to move around the board and Enter to fire.</p>
			{/if}
		</section>

		<section aria-labelledby="fleet-title">
			<h2 id="fleet-title">Your fleet</h2>
			<p class="caption">
				Ships lost: {yourSunk.length} of 5{yourSunk.length ? ` (${yourSunk.join(', ')})` : ''}
			</p>
			<BoardGrid board={game.yourBoard} label="Your fleet" own />
		</section>
	{:else}
		{#each game.boards as board, seat (seat)}
			<section aria-labelledby="board-{seat}-title">
				<h2 id="board-{seat}-title">{game.players[seat]?.username ?? 'Waiting for a player'}'s waters</h2>
				<p class="caption">Ships sunk: {sunkShips(board, false).length} of 5</p>
				<BoardGrid {board} label="{game.players[seat]?.username ?? 'Open seat'}'s waters" />
			</section>
		{/each}
	{/if}
</div>

<section class="legend" aria-labelledby="legend-title">
	<h2 id="legend-title">Key</h2>
	<Legend />
</section>

<style>
	.back {
		margin-bottom: var(--space-2);
	}

	.versus {
		margin-bottom: var(--space-3);
		color: var(--color-text-muted);
		font-size: var(--text-lg);
	}

	.status {
		margin-bottom: var(--space-3);
		padding: var(--space-3) var(--space-4);
		background-color: var(--color-surface);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius-lg);
	}

	.status.over {
		border-color: var(--color-accent);
		box-shadow: 4px 4px 0 var(--color-accent);
	}

	.status h2 {
		margin-bottom: var(--space-1);
		font-size: var(--text-base);
		color: var(--color-accent);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.summary {
		margin-bottom: var(--space-3);
		font-size: var(--text-lg);
		font-weight: 700;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.actions form {
		margin: 0;
	}

	.poll {
		margin: var(--space-3) 0 0;
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}

	.messages {
		min-height: 2.5rem;
	}

	.messages p {
		margin: 0 0 var(--space-1);
		font-weight: 800;
	}

	.alert {
		padding: var(--space-2) var(--space-3);
		background-color: var(--color-danger-bg);
		border: 2px solid var(--color-danger);
		border-radius: var(--radius);
		color: var(--color-danger);
		font-weight: 700;
	}

	.boards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		gap: var(--space-5) var(--space-4);
		margin: var(--space-4) 0;
	}

	.boards h2 {
		margin-bottom: var(--space-1);
	}

	.caption,
	.hint {
		margin-bottom: var(--space-2);
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}

	.hint {
		margin-top: var(--space-2);
	}

	.legend h2 {
		font-size: var(--text-lg);
	}
</style>
