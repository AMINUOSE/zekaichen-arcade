<script>
	let { state } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
	{#if state === 'ship'}
		<rect x="3" y="8" width="18" height="8" rx="3" fill="currentColor" />
	{:else if state === 'miss'}
		<circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.5" />
	{:else if state === 'hit' || state === 'sunk'}
		<path
			d="M6 6 L18 18 M18 6 L6 18"
			stroke="currentColor"
			stroke-width="3.5"
			stroke-linecap="round"
		/>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
