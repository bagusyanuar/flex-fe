<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from 'dystopia-linear-lib/components/card';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { PasswordField } from 'dystopia-linear-lib/components/password-field';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { toast } from 'dystopia-linear-lib/components/toast';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconLock from '~icons/lucide/lock';
	import IconUser from '~icons/lucide/user';
	import { LOGIN_SUCCESS_MESSAGE, useLoginForm } from '../hooks/use-login-form.svelte';

	interface LoginFormProps {
		onSuccess: () => void;
	}

	let { onSuccess }: LoginFormProps = $props();

	const { form, errors, enhance, message, submitting } = useLoginForm({
		onSuccess: () => onSuccess()
	});

	const errorMessage = $derived(
		$message && $message !== LOGIN_SUCCESS_MESSAGE ? String($message) : null
	);

	$effect(() => {
		if ($message === LOGIN_SUCCESS_MESSAGE) {
			const msg = String($message);
			untrack(() => {
				toast.success(msg);
			});
		}
	});
</script>

<Card class="w-full max-w-md border border-border bg-surface shadow-sm">
	<CardHeader class="space-y-1.5 pb-4">
		<div class="mb-2 flex items-center gap-2.5">
			<div
				class="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
			>
				FX
			</div>
			<div>
				<Typography variant="small" as="p" class="font-medium text-foreground">
					Flex Printing
				</Typography>
				<Typography variant="small" as="p" class="text-foreground-subtle">
					Inventory &amp; Trading System
				</Typography>
			</div>
		</div>

		<CardTitle>
			<Typography variant="h2" as="h1">Masuk ke Akun</Typography>
		</CardTitle>
		<CardDescription>
			<Typography variant="muted" as="p">
				Masukkan username dan password Anda untuk mengakses sistem operasional.
			</Typography>
		</CardDescription>
	</CardHeader>

	<CardContent>
		<form method="POST" use:enhance novalidate class="space-y-4">
			{#if errorMessage}
				<Alert variant="danger">
					{#snippet icon()}
						<IconAlertCircle class="size-4" />
					{/snippet}
					{#snippet description()}
						<Typography variant="small" as="span" class="text-inherit">
							{errorMessage}
						</Typography>
					{/snippet}
				</Alert>
			{/if}

			<div class="space-y-1.5">
				<Label for="login-username">Username</Label>
				<TextField
					id="login-username"
					name="username"
					bind:value={$form.username}
					placeholder="Masukkan username"
					autocomplete="username"
					invalid={!!$errors.username}
					disabled={$submitting}
				>
					{#snippet prefix()}
						<IconUser class="size-4 text-foreground-subtle" />
					{/snippet}
				</TextField>
				{#if $errors.username?.[0]}
					<HelperText invalid>{$errors.username[0]}</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="login-password">Password</Label>
				<PasswordField
					id="login-password"
					name="password"
					bind:value={$form.password}
					placeholder="Masukkan password"
					autocomplete="current-password"
					invalid={!!$errors.password}
					disabled={$submitting}
				>
					{#snippet prefix()}
						<IconLock class="size-4 text-foreground-subtle" />
					{/snippet}
				</PasswordField>
				{#if $errors.password?.[0]}
					<HelperText invalid>{$errors.password[0]}</HelperText>
				{/if}
			</div>

			<Button type="submit" class="w-full" isLoading={$submitting} disabled={$submitting}>
				Masuk
			</Button>

			<Typography variant="small" as="p" class="pt-1 text-center text-foreground-subtle">
				Lupa password? Hubungi Administrator untuk reset password.
			</Typography>
		</form>
	</CardContent>
</Card>
