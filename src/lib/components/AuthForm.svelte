<script>
	import { enhance } from '$app/forms';
	import Button from '#lib/components/Button.svelte';

	let { mode, form, redirectTo = '' } = $props();

	let submitting = $state(false);

	const register = $derived(mode === 'register');
	const errors = $derived(form?.fieldErrors ?? {});
</script>

<form
	method="POST"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			submitting = false;
		};
	}}
>
	{#if form?.error}
		<p class="error" id="form-error" role="alert">{form.error}</p>
	{/if}

	<input type="hidden" name="redirectTo" value={redirectTo} />

	<div class="field">
		<label for="email">Email</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.email ?? ''}
			aria-invalid={errors.email || (form?.error && !register) ? 'true' : undefined}
			aria-describedby={errors.email ? 'email-error' : undefined}
		/>
		{#if errors.email}<p class="field-error" id="email-error">{errors.email}</p>{/if}
	</div>

	<div class="field">
		<label for="password">Password</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete={register ? 'new-password' : 'current-password'}
			required
			minlength={register ? 8 : undefined}
			maxlength="72"
			aria-invalid={errors.password ? 'true' : undefined}
			aria-describedby={register ? (errors.password ? 'password-error' : 'password-hint') : undefined}
		/>
		{#if register}
			<p class="hint" id="password-hint">At least 8 characters.</p>
		{/if}
		{#if errors.password}<p class="field-error" id="password-error">{errors.password}</p>{/if}
	</div>

	<Button type="submit" disabled={submitting}>
		{#if submitting}
			{register ? 'Creating account…' : 'Logging in…'}
		{:else}
			{register ? 'Create account' : 'Log in'}
		{/if}
	</Button>
</form>

<style>
	form {
		display: grid;
		gap: var(--space-3);
		max-width: 26rem;
		padding: var(--space-4);
		background-color: var(--color-surface);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius-lg);
		box-shadow: 4px 4px 0 var(--color-ink);
	}

	.field {
		display: grid;
		gap: var(--space-1);
	}

	label {
		font-weight: 700;
	}

	input[type='email'],
	input[type='password'] {
		min-height: var(--tap-target);
		padding: var(--space-2) var(--space-3);
		border: 2px solid var(--color-ink);
		border-radius: var(--radius);
		background-color: var(--color-bg);
		color: var(--color-text);
		font: inherit;
	}

	input[aria-invalid='true'] {
		border-color: var(--color-danger);
	}

	p {
		margin: 0;
	}

	.hint {
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}

	.error,
	.field-error {
		color: var(--color-danger);
		font-weight: 700;
	}

	.error {
		padding: var(--space-2) var(--space-3);
		background-color: var(--color-danger-bg);
		border: 2px solid var(--color-danger);
		border-radius: var(--radius);
	}

	.field-error {
		font-size: var(--text-sm);
	}

	form :global(.button) {
		justify-self: start;
	}

	@media (max-width: 600px) {
		form {
			box-shadow: 3px 3px 0 var(--color-ink);
		}
	}
</style>
