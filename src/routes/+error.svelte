<script>
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
</script>

<svelte:head>
	<title>{page.status} | Side Quest</title>
</svelte:head>

<h1>{page.status === 404 ? 'We could not find that page' : 'Something went wrong'}</h1>
<p class="page-intro" role="alert">{page.error?.message}</p>

<Button href="/">Back to the home page</Button>
