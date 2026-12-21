<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import type { Uom } from '../../domain/uom.entity';
	import { useUomForm } from '../hooks/use-uom-form.svelte';

	interface UomFormModalProps {
		open: boolean;
		uom: Uom | null;
	}

	let { open = $bindable(false), uom }: UomFormModalProps = $props();

	const { form, errors, enhance, submitting, isEditing, openCreate, openEdit } = useUomForm({
		onSuccess: () => {
			open = false;
		}
	});

	$effect(() => {
		if (!open) return;
		const target = uom;
		untrack(() => {
			if (target) openEdit(target);
			else openCreate();
		});
	});
</script>

<Dialog
	bind:open
	classes={{
		trigger: 'hidden',
		overlay: 'bg-overlay! backdrop-blur-sm',
		content: 'p-0!',
		title: 'px-surface py-4 pr-12',
		body: 'mt-0!',
		close: 'top-3 right-4'
	}}
>
	{#snippet trigger()}{/snippet}
	{#snippet title()}Form Satuan{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="space-y-4 p-surface">
			<div class="space-y-1.5">
				<Label for="uom-name" required>Nama</Label>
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
		</div>

		<Separator />

		<div class="flex justify-end gap-cozy px-surface py-4">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				{isEditing ? 'Simpan Perubahan' : 'Tambah Satuan'}
			</Button>
		</div>
	</form>
</Dialog>
