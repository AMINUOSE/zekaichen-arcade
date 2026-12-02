<script>
	import { enhance } from '$app/forms';
	import Button from '#lib/components/Button.svelte';

	let { game, joinable = false } = $props();

	let joining = $state(false);

	const opponent = $derived(game.you === null ? null : game.players[1 - game.you]);
	const creator = $derived(game.players[0]?.username ?? 'someone');

	const title = $derived(
		joinable
			? `${creator} is waiting for an opponent`
			: opponent
				? `Against ${opponent.username}`
				: 'Waiting for an opponent'
	);

	const status = $derived.by(() => {
		if (game.status === 'waiting') return joinable ? 'Open to join' : 'Waiting for someone to join';
		if (game.status === 'finished') return game.result === 'won' ? 'You won' : 'You lost';
		return game.yourTurn ? 'Your turn' : "Opponent's turn";
	});
</script>

<li class="row">
	<div>
		<h3>{title}</h3>
		<p class="status" class:turn={game.yourTurn}>{status}</p>
	</div>

	{#if joinable}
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
			<input type="hidden" name="id" value={game.id} />
			<Button type="submit" disabled={joining}>{joining ? 'Joining…' : 'Join game'}</Button>
		</form>
	{:else}
		<Button href="/games/battleship/{game.id}">
			{game.status === 'finished' ? 'View game' : 'Open game'}
		</Button>
	{/if}
</li>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
		padding: var(--space-3) var(--space-4);
		background-color: var(--color-surface);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius);
	}

	h3 {
		margin: 0;
	}

	.status {
		margin: 0;
		color: var(--color-text-muted);
	}

	.turn {
		color: var(--color-accent);
		font-weight: 800;
	}

	form {
		margin: 0;
	}
</style>
