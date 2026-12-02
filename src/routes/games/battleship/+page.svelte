<script>
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import Button from '#lib/components/Button.svelte';
	import GameRow from '#lib/components/battleship/GameRow.svelte';
	import { startPolling, POLL_INTERVAL_MS } from '#lib/poll.js';

	let { data, form } = $props();

	let creating = $state(false);
	let retrying = $state(false);

	async function retry() {
		if (retrying) return;
		retrying = true;
		await invalidateAll();
		retrying = false;
	}

	// Keep the list fresh so new games and your opponent's moves show up on their own
	onMount(() => startPolling(() => !creating, retry));
</script>

<svelte:head>
	<title>Battleship | Side Quest</title>
	<meta name="description" content="Start a game of Battleship or join someone who is waiting." />
</svelte:head>

<h1>Battleship</h1>
<p class="page-intro">
	Sink every ship on your opponent's board before they sink yours. The board does not update by
	itself, so refresh to see your opponent's move.
</p>

{#if form?.error}
	<p class="alert" role="alert">{form.error}</p>
{/if}

{#if data.error}
	<section class="panel" aria-labelledby="problem-title">
		<h2 id="problem-title">We could not load your games</h2>
		<p role="alert">{data.error}</p>
		<Button onclick={retry} disabled={retrying}>{retrying ? 'Trying again…' : 'Try again'}</Button>
	</section>
{:else}
	<p class="poll">This list checks for changes every {POLL_INTERVAL_MS / 1000} seconds.</p>

	<form
		method="POST"
		action="?/create"
		class="create"
		use:enhance={() => {
			creating = true;
			return async ({ update }) => {
				await update();
				creating = false;
			};
		}}
	>
		<Button type="submit" disabled={creating}>{creating ? 'Starting a game…' : 'Start a new game'}</Button>
	</form>

	<section class="page-section" aria-labelledby="mine-title">
		<h2 id="mine-title">Your games</h2>
		{#if data.mine.length === 0}
			<p class="empty">You are not in any games yet. Start one, or join a game below.</p>
		{:else}
			<ul role="list">
				{#each data.mine as game (game.id)}
					<GameRow {game} />
				{/each}
			</ul>
		{/if}
	</section>

	<section class="page-section" aria-labelledby="open-title">
		<h2 id="open-title">Games waiting for an opponent</h2>
		{#if data.open.length === 0}
			<p class="empty">Nobody is waiting for an opponent right now. Start a game and others can join it.</p>
		{:else}
			<ul role="list">
				{#each data.open as game (game.id)}
					<GameRow {game} joinable />
				{/each}
			</ul>
		{/if}
	</section>
{/if}

<style>
	ul {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.create {
		margin-bottom: var(--space-5);
	}

	.poll {
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}

	.empty {
		padding: var(--space-4);
		border: 2px dashed var(--color-ink);
		border-radius: var(--radius);
		color: var(--color-text-muted);
	}

	.alert {
		padding: var(--space-2) var(--space-3);
		background-color: var(--color-danger-bg);
		border: 2px solid var(--color-danger);
		border-radius: var(--radius);
		color: var(--color-danger);
		font-weight: 700;
	}

	.panel {
		padding: var(--space-4);
		background-color: var(--color-surface);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius-lg);
	}

	.panel p {
		color: var(--color-danger);
		font-weight: 700;
	}
</style>
