<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import type { Brand } from '../../domain/brand.entity';
	import { useBrandForm } from '../hooks/use-brand-form.svelte';

	interface BrandFormModalProps {
		open: boolean;
		brand: Brand | null;
	}

	let { open = $bindable(false), brand }: BrandFormModalProps = $props();

	const { form, errors, enhance, submitting, isEditing, openCreate, openEdit } = useBrandForm({
		onSuccess: () => {
			open = false;
		}
	});

	$effect(() => {
		if (!open) return;
		const target = brand;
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
	{#snippet title()}Form Merek{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="space-y-4 p-surface">
			<div class="space-y-1.5">
				<Label for="brand-name" required>Nama</Label>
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
		</div>

		<Separator />

		<div class="flex justify-end gap-cozy px-surface py-4">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				{isEditing ? 'Simpan Perubahan' : 'Tambah Merek'}
			</Button>
		</div>
	</form>
</Dialog>
