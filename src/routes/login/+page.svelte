<script>
	import AuthForm from '#lib/components/AuthForm.svelte';

	let { data, form } = $props();

	const registerHref = $derived(
		data.redirectTo ? `/register?redirectTo=${encodeURIComponent(data.redirectTo)}` : '/register'
	);
</script>

<svelte:head>
	<title>Log in | Side Quest</title>
	<meta name="description" content="Log in to play Battleship." />
</svelte:head>

<h1>Log in</h1>
<p class="page-intro">Log in to play Battleship and pick up your games.</p>

<AuthForm mode="login" {form} redirectTo={data.redirectTo} />

<p class="switch">New here? <a href={registerHref}>Create an account</a>.</p>

<style>
	.switch {
		margin-top: var(--space-4);
	}
</style>
