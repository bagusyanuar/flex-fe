<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { PasswordField } from 'dystopia-linear-lib/components/password-field';
	import { toast } from 'dystopia-linear-lib/components/toast';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import {
		CHANGE_PASSWORD_SUCCESS_MESSAGE,
		useChangePasswordForm
	} from '../hooks/use-change-password-form.svelte';

	interface ChangePasswordModalProps {
		open: boolean;
		onSuccess: () => void;
	}

	let { open = $bindable(false), onSuccess }: ChangePasswordModalProps = $props();

	const { form, errors, enhance, message, submitting, resetForm } = useChangePasswordForm({
		onSuccess: () => {
			open = false;
			onSuccess();
		}
	});

	const errorMessage = $derived(
		$message && $message !== CHANGE_PASSWORD_SUCCESS_MESSAGE ? String($message) : null
	);

	$effect(() => {
		if (open) {
			untrack(() => {
				resetForm();
			});
		}
	});

	$effect(() => {
		if ($message === CHANGE_PASSWORD_SUCCESS_MESSAGE) {
			const msg = String($message);
			untrack(() => {
				toast.success(msg);
			});
		}
	});
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}Ubah Password{/snippet}
	{#snippet description()}
		Perbarui password akun Anda. Setelah berhasil, Anda perlu masuk kembali.
	{/snippet}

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
			<Label for="current-password">Password Saat Ini</Label>
			<PasswordField
				id="current-password"
				name="currentPassword"
				bind:value={$form.currentPassword}
				placeholder="Masukkan password saat ini"
				autocomplete="current-password"
				invalid={!!$errors.currentPassword}
				disabled={$submitting}
			/>
			{#if $errors.currentPassword?.[0]}
				<HelperText invalid>{$errors.currentPassword[0]}</HelperText>
			{/if}
		</div>

		<div class="space-y-1.5">
			<Label for="new-password">Password Baru</Label>
			<PasswordField
				id="new-password"
				name="newPassword"
				bind:value={$form.newPassword}
				placeholder="Minimal 6 karakter"
				autocomplete="new-password"
				invalid={!!$errors.newPassword}
				disabled={$submitting}
			/>
			{#if $errors.newPassword?.[0]}
				<HelperText invalid>{$errors.newPassword[0]}</HelperText>
			{/if}
		</div>

		<div class="space-y-1.5">
			<Label for="confirm-password">Konfirmasi Password Baru</Label>
			<PasswordField
				id="confirm-password"
				name="confirmPassword"
				bind:value={$form.confirmPassword}
				placeholder="Ulangi password baru"
				autocomplete="new-password"
				invalid={!!$errors.confirmPassword}
				disabled={$submitting}
			/>
			{#if $errors.confirmPassword?.[0]}
				<HelperText invalid>{$errors.confirmPassword[0]}</HelperText>
			{/if}
		</div>

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>Simpan Password</Button>
		</div>
	</form>
</Dialog>
