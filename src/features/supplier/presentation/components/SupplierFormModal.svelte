<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import type { Supplier } from '../../domain/supplier.entity';
	import { useSupplierForm } from '../hooks/use-supplier-form.svelte';

	interface SupplierFormModalProps {
		open: boolean;
		supplier: Supplier | null;
	}

	let { open = $bindable(false), supplier }: SupplierFormModalProps = $props();

	const { form, errors, enhance, submitting, isEditing, openCreate, openEdit } = useSupplierForm({
		onSuccess: () => {
			open = false;
		}
	});

	$effect(() => {
		if (!open) return;
		const target = supplier;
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
		content: 'max-w-xl! p-0!',
		title: 'px-surface py-4 pr-12',
		body: 'mt-0!',
		close: 'top-3 right-4'
	}}
>
	{#snippet trigger()}{/snippet}
	{#snippet title()}{isEditing ? 'Edit Supplier' : 'Tambah Supplier'}{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="space-y-4 p-surface">
			<div class="space-y-1.5">
				<Label for="supplier-name" required>Nama</Label>
				<TextField
					id="supplier-name"
					name="name"
					bind:value={$form.name}
					placeholder="Contoh: PT Surya Media Grafika"
					invalid={!!$errors.name}
					disabled={$submitting}
				/>
				{#if $errors.name?.[0]}
					<HelperText invalid class="text-xs">{$errors.name[0]}</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="supplier-phone">No. HP / WhatsApp (Opsional)</Label>
				<TextField
					id="supplier-phone"
					name="phone"
					type="tel"
					bind:value={$form.phone}
					placeholder="Contoh: 0812-3456-7890"
					invalid={!!$errors.phone}
					disabled={$submitting}
				/>
				{#if $errors.phone?.[0]}
					<HelperText invalid class="text-xs">{$errors.phone[0]}</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="supplier-address">Alamat (Opsional)</Label>
				<Textarea
					id="supplier-address"
					name="address"
					bind:value={$form.address}
					placeholder="Alamat gudang atau kantor supplier..."
					rows={3}
					invalid={!!$errors.address}
					disabled={$submitting}
				/>
				{#if $errors.address?.[0]}
					<HelperText invalid class="text-xs">{$errors.address[0]}</HelperText>
				{/if}
			</div>
		</div>

		<Separator />

		<div class="flex justify-end gap-cozy px-surface py-4">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				<IconCheckCircle2 class="size-4" />
				{isEditing ? 'Simpan Perubahan' : 'Simpan'}
			</Button>
		</div>
	</form>
</Dialog>
