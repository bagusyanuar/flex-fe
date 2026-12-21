<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Switch } from 'dystopia-linear-lib/components/switch';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { toast } from 'dystopia-linear-lib/components/toast';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import type { Uom } from '../../domain/uom.entity';
	import {
		UOM_CREATE_SUCCESS_MESSAGE,
		UOM_UPDATE_SUCCESS_MESSAGE,
		useUomForm
	} from '../hooks/use-uom-form.svelte';

	interface UomFormModalProps {
		open: boolean;
		uom: Uom | null;
	}

	let { open = $bindable(false), uom }: UomFormModalProps = $props();

	const { form, errors, enhance, message, submitting, isEditing, openCreate, openEdit } =
		useUomForm({
			onSuccess: () => {
				open = false;
			}
		});

	const errorMessage = $derived(
		$message && $message !== UOM_CREATE_SUCCESS_MESSAGE && $message !== UOM_UPDATE_SUCCESS_MESSAGE
			? String($message)
			: null
	);

	$effect(() => {
		if (!open) return;
		const target = uom;
		untrack(() => {
			if (target) openEdit(target);
			else openCreate();
		});
	});

	$effect(() => {
		if ($message === UOM_CREATE_SUCCESS_MESSAGE || $message === UOM_UPDATE_SUCCESS_MESSAGE) {
			const msg = String($message);
			untrack(() => {
				toast.success(msg);
			});
		}
	});
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}{isEditing ? 'Edit Satuan (UoM)' : 'Tambah Satuan (UoM)'}{/snippet}
	{#snippet description()}
		Atur kode satuan, nama tampilan, dan dukungan angka desimal.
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
				<Label for="uom-code">Kode Satuan</Label>
				<TextField
					id="uom-code"
					name="code"
					bind:value={$form.code}
					placeholder="Contoh: ROLL"
					classes={{ input: 'uppercase' }}
					invalid={!!$errors.code}
					disabled={$submitting}
				/>
				{#if $errors.code?.[0]}
					<HelperText invalid>{$errors.code[0]}</HelperText>
				{:else}
					<HelperText>Otomatis huruf kapital (misal ROLL, LBR, DUS).</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="uom-name">Nama Satuan</Label>
				<TextField
					id="uom-name"
					name="name"
					bind:value={$form.name}
					placeholder="Contoh: Roll"
					invalid={!!$errors.name}
					disabled={$submitting}
				/>
				{#if $errors.name?.[0]}
					<HelperText invalid>{$errors.name[0]}</HelperText>
				{/if}
			</div>
		</div>

		<div class="space-y-1.5">
			<Label for="uom-description">Deskripsi (Opsional)</Label>
			<Textarea
				id="uom-description"
				name="description"
				bind:value={$form.description}
				placeholder="Keterangan penggunaan satuan..."
				rows={3}
				invalid={!!$errors.description}
				disabled={$submitting}
			/>
			{#if $errors.description?.[0]}
				<HelperText invalid>{$errors.description[0]}</HelperText>
			{/if}
		</div>

		<div
			class="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3"
		>
			<div class="space-y-0.5 pr-4">
				<Label for="uom-allow-decimal" class="cursor-pointer">Izinkan Angka Desimal</Label>
				<Typography variant="small" as="p" class="text-foreground-subtle">
					Aktifkan jika satuan ini boleh menggunakan jumlah pecahan (misal Meter atau Kg).
				</Typography>
			</div>
			<Switch id="uom-allow-decimal" bind:checked={$form.allowDecimal} disabled={$submitting} />
		</div>

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				{isEditing ? 'Simpan Perubahan' : 'Tambah Satuan'}
			</Button>
		</div>
	</form>
</Dialog>
