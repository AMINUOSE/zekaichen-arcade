<script>
	import { tick } from 'svelte';
	import { scale } from 'svelte/transition';
	import { motion } from '#lib/motion.js';
	import { isValidShot } from '@aminuose/arcade-core';
	import CellIcon from '#lib/components/battleship/CellIcon.svelte';
	import { ROW_LABELS, cellName, cellState, sunkShips, STATE_LABELS } from '#lib/battleship.js';

	let { board, label, own = false, fireable = false, busy = false, onfire = () => {} } = $props();

	let focused = $state({ x: 0, y: 0 });
	let table;

	const sunk = $derived(sunkShips(board, own));

	/** A miss ripples out to size, a hit or a sinking pops in. */
	function iconTransition(state) {
		if (state === 'miss') return { start: 1.9, opacity: 0, duration: motion(380) };
		if (state === 'hit' || state === 'sunk') return { start: 0.2, opacity: 0, duration: motion(320) };
		return { duration: 0 };
	}

	function canFire(x, y) {
		return fireable && !busy && isValidShot(board, x, y);
	}

	function squareLabel(x, y, state) {
		const base = `${cellName(x, y)}, ${STATE_LABELS[state]}`;
		return fireable && canFire(x, y) ? `${base}. Press to fire` : base;
	}

	async function onkeydown(event, x, y) {
		const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
		const move = moves[event.key];
		if (!move) return;

		event.preventDefault();
		const next = {
			x: Math.min(9, Math.max(0, x + move[0])),
			y: Math.min(9, Math.max(0, y + move[1]))
		};

		focused = next;
		await tick();
		table.querySelector(`[data-x="${next.x}"][data-y="${next.y}"]`)?.focus();
	}
</script>

<table bind:this={table} aria-label={label} class:own>
	<thead>
		<tr>
			<td></td>
			{#each { length: 10 } as _, x (x)}
				<th scope="col">{x + 1}</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each board as row, y (y)}
			<tr>
				<th scope="row">{ROW_LABELS[y]}</th>
				{#each row as cell, x (x)}
					{@const state = cellState(cell, own, sunk)}
					<td>
						<div class="box">
						{#if fireable}
							<button
								type="button"
								class="square {state}"
								class:ready={canFire(x, y)}
								data-x={x}
								data-y={y}
								tabindex={focused.x === x && focused.y === y ? 0 : -1}
								aria-label={squareLabel(x, y, state)}
								aria-disabled={canFire(x, y) ? undefined : 'true'}
								onfocus={() => (focused = { x, y })}
								onkeydown={(event) => onkeydown(event, x, y)}
								onclick={() => canFire(x, y) && onfire(x, y)}
							>
								{#key state}
									<span class="icon" in:scale|global={iconTransition(state)}><CellIcon {state} /></span>
								{/key}
							</button>
						{:else}
							<span class="square {state}" role="img" aria-label="{cellName(x, y)}, {STATE_LABELS[state]}">
								{#key state}
									<span class="icon" in:scale|global={iconTransition(state)}><CellIcon {state} /></span>
								{/key}
							</span>
						{/if}
						</div>
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		width: 100%;
		max-width: 28rem;
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 2px;
		padding: var(--space-1);
		background-color: var(--bs-water-line);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius);
	}

	th,
	thead td {
		padding: 0;
		background-color: transparent;
		color: var(--color-ink);
		font-size: var(--text-sm);
		font-weight: 800;
		text-align: center;
	}

	/* The label column is narrower than a square */
	th[scope='row'],
	thead td {
		width: 1.4rem;
	}

	td {
		padding: 0;
	}

	/* A square made from padding, because aspect-ratio inside table cells is unreliable in Safari */
	.box {
		position: relative;
		width: 100%;
		padding-bottom: 100%;
	}

	.square {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 12%;
		border: 1px solid var(--bs-water-line);
		border-radius: 3px;
		background-color: var(--bs-water);
		color: var(--color-ink);
		-webkit-appearance: none;
		appearance: none;
		font: inherit;
	}

	button.square {
		cursor: not-allowed;
	}

	button.ready {
		cursor: crosshair;
	}

	button.ready:hover,
	button.ready:focus-visible {
		background-color: var(--color-paper);
		outline: 3px solid var(--color-accent);
		outline-offset: -1px;
	}

	button.square:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 1px;
	}

	.icon {
		display: block;
		width: 100%;
	}

	.ship {
		background-color: var(--bs-ship);
	}

	.hit {
		background-color: var(--bs-hit);
		animation: flash-hit 700ms ease-out;
	}

	.miss {
		animation: flash-miss 600ms ease-out;
	}

	.sunk {
		background-color: var(--bs-sunk);
		color: var(--color-paper);
		border-color: var(--bs-sunk);
		animation: flash-sunk 800ms ease-out;
	}

	/* Each flash settles into the colour the square keeps afterwards */
	@keyframes flash-hit {
		from {
			background-color: #ff8a4c;
		}
	}

	@keyframes flash-miss {
		from {
			background-color: #9cc3ea;
		}
	}

	@keyframes flash-sunk {
		from {
			background-color: var(--color-paper);
		}
	}

	@media (max-width: 600px) {
		th[scope='row'],
		thead td {
			width: 1.1rem;
		}

		th {
			font-size: 0.7rem;
		}
	}
</style>
