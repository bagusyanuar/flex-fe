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
	import type { Customer } from '../../domain/customer.entity';
	import { useCustomerForm } from '../hooks/use-customer-form.svelte';

	interface CustomerFormModalProps {
		open: boolean;
		customer: Customer | null;
	}

	let { open = $bindable(false), customer }: CustomerFormModalProps = $props();

	const { form, errors, enhance, submitting, isEditing, openCreate, openEdit } = useCustomerForm({
		onSuccess: () => {
			open = false;
		}
	});

	$effect(() => {
		if (!open) return;
		const target = customer;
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
	{#snippet title()}{isEditing ? 'Edit Customer' : 'Tambah Customer'}{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="space-y-4 p-surface">
			<div class="space-y-1.5">
				<Label for="customer-name" required>Nama</Label>
				<TextField
					id="customer-name"
					name="name"
					bind:value={$form.name}
					placeholder="Contoh: Percetakan Mega Warna"
					invalid={!!$errors.name}
					disabled={$submitting}
				/>
				{#if $errors.name?.[0]}
					<HelperText invalid class="text-xs">{$errors.name[0]}</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="customer-phone">No. HP / WhatsApp (Opsional)</Label>
				<TextField
					id="customer-phone"
					name="phone"
					type="tel"
					bind:value={$form.phone}
					placeholder="Contoh: 0812-8899-1122"
					invalid={!!$errors.phone}
					disabled={$submitting}
				/>
				{#if $errors.phone?.[0]}
					<HelperText invalid class="text-xs">{$errors.phone[0]}</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="customer-address">Alamat (Opsional)</Label>
				<Textarea
					id="customer-address"
					name="address"
					bind:value={$form.address}
					placeholder="Alamat toko, kantor, atau pengiriman customer..."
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
