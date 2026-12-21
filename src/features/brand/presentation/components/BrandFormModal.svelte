<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { toast } from 'dystopia-linear-lib/components/toast';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import type { Brand } from '../../domain/brand.entity';
	import {
		BRAND_CREATE_SUCCESS_MESSAGE,
		BRAND_UPDATE_SUCCESS_MESSAGE,
		useBrandForm
	} from '../hooks/use-brand-form.svelte';

	interface BrandFormModalProps {
		open: boolean;
		brand: Brand | null;
	}

	let { open = $bindable(false), brand }: BrandFormModalProps = $props();

	const { form, errors, enhance, message, submitting, isEditing, openCreate, openEdit } =
		useBrandForm({
			onSuccess: () => {
				open = false;
			}
		});

	const errorMessage = $derived(
		$message &&
			$message !== BRAND_CREATE_SUCCESS_MESSAGE &&
			$message !== BRAND_UPDATE_SUCCESS_MESSAGE
			? String($message)
			: null
	);

	$effect(() => {
		if (!open) return;
		const target = brand;
		untrack(() => {
			if (target) openEdit(target);
			else openCreate();
		});
	});

	$effect(() => {
		if ($message === BRAND_CREATE_SUCCESS_MESSAGE || $message === BRAND_UPDATE_SUCCESS_MESSAGE) {
			const msg = String($message);
			untrack(() => {
				toast.success(msg);
			});
		}
	});
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}{isEditing ? 'Edit Merek' : 'Tambah Merek'}{/snippet}
	{#snippet description()}
		Kelola kode dan nama merek/pabrikan bahan digital printing.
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

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div class="space-y-1.5">
				<Label for="brand-code">Kode Merek</Label>
				<TextField
					id="brand-code"
					name="code"
					bind:value={$form.code}
					placeholder="Contoh: RITRAMA"
					classes={{ input: 'uppercase' }}
					invalid={!!$errors.code}
					disabled={$submitting}
				/>
				{#if $errors.code?.[0]}
					<HelperText invalid>{$errors.code[0]}</HelperText>
				{:else}
					<HelperText>Otomatis huruf kapital (misal RITRAMA, ORACAL).</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="brand-name">Nama Merek</Label>
				<TextField
					id="brand-name"
					name="name"
					bind:value={$form.name}
					placeholder="Contoh: Ritrama"
					invalid={!!$errors.name}
					disabled={$submitting}
				/>
				{#if $errors.name?.[0]}
					<HelperText invalid>{$errors.name[0]}</HelperText>
				{/if}
			</div>
		</div>

		<div class="space-y-1.5">
			<Label for="brand-description">Deskripsi (Opsional)</Label>
			<Textarea
				id="brand-description"
				name="description"
				bind:value={$form.description}
				placeholder="Keterangan singkat merek atau jenis produk..."
				rows={3}
				invalid={!!$errors.description}
				disabled={$submitting}
			/>
			{#if $errors.description?.[0]}
				<HelperText invalid>{$errors.description[0]}</HelperText>
			{/if}
		</div>

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				{isEditing ? 'Simpan Perubahan' : 'Tambah Merek'}
			</Button>
		</div>
	</form>
</Dialog>
