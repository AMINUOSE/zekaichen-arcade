<script>
	import AuthForm from '#lib/components/AuthForm.svelte';

	let { data, form } = $props();

	const loginHref = $derived(
		data.redirectTo ? `/login?redirectTo=${encodeURIComponent(data.redirectTo)}` : '/login'
	);
</script>

<svelte:head>
	<title>Register | Side Quest</title>
	<meta name="description" content="Create an account to play Battleship." />
</svelte:head>

<h1>Create an account</h1>
<p class="page-intro">An account lets you start games, join other players, and keep your games across visits.</p>

<AuthForm mode="register" {form} redirectTo={data.redirectTo} />

<p class="switch">Already have an account? <a href={loginHref}>Log in</a>.</p>

<style>
	.switch {
		margin-top: var(--space-4);
	}
</style>
