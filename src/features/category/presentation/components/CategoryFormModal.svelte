<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Select } from 'dystopia-linear-lib/components/select';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { toast } from 'dystopia-linear-lib/components/toast';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import type { Category } from '../../domain/category.entity';
	import {
		CATEGORY_CREATE_SUCCESS_MESSAGE,
		CATEGORY_UPDATE_SUCCESS_MESSAGE,
		useCategoryForm
	} from '../hooks/use-category-form.svelte';

	interface CategoryFormModalProps {
		open: boolean;
		category: Category | null;
	}

	let { open = $bindable(false), category }: CategoryFormModalProps = $props();

	const {
		form,
		errors,
		enhance,
		message,
		submitting,
		isEditing,
		parentOptions,
		openCreate,
		openEdit
	} = useCategoryForm({
		onSuccess: () => {
			open = false;
		}
	});

	const errorMessage = $derived(
		$message &&
			$message !== CATEGORY_CREATE_SUCCESS_MESSAGE &&
			$message !== CATEGORY_UPDATE_SUCCESS_MESSAGE
			? String($message)
			: null
	);

	$effect(() => {
		if (!open) return;
		const target = category;
		untrack(() => {
			if (target) openEdit(target);
			else openCreate();
		});
	});

	$effect(() => {
		if (
			$message === CATEGORY_CREATE_SUCCESS_MESSAGE ||
			$message === CATEGORY_UPDATE_SUCCESS_MESSAGE
		) {
			const msg = String($message);
			untrack(() => {
				toast.success(msg);
			});
		}
	});
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}{isEditing ? 'Edit Kategori' : 'Tambah Kategori'}{/snippet}
	{#snippet description()}
		Kelola pengelompokan dan hierarki kategori bahan digital printing.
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
			<Label for="category-parent">Induk Kategori (Opsional)</Label>
			<Select
				id="category-parent"
				name="parentId"
				bind:value={$form.parentId}
				disabled={$submitting}
			>
				<option value="">Tanpa Induk (Kategori Utama)</option>
				{#each parentOptions as option (option.id)}
					<option value={option.id}>{option.name} ({option.code})</option>
				{/each}
			</Select>
			<HelperText>Kosongkan jika kategori ini merupakan kategori utama.</HelperText>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div class="space-y-1.5">
				<Label for="category-code">Kode Kategori</Label>
				<TextField
					id="category-code"
					name="code"
					bind:value={$form.code}
					placeholder="Contoh: STICKER-VINYL"
					classes={{ input: 'uppercase' }}
					invalid={!!$errors.code}
					disabled={$submitting}
				/>
				{#if $errors.code?.[0]}
					<HelperText invalid>{$errors.code[0]}</HelperText>
				{:else}
					<HelperText>Otomatis huruf kapital.</HelperText>
				{/if}
			</div>

			<div class="space-y-1.5">
				<Label for="category-name">Nama Kategori</Label>
				<TextField
					id="category-name"
					name="name"
					bind:value={$form.name}
					placeholder="Contoh: Sticker Vinyl"
					invalid={!!$errors.name}
					disabled={$submitting}
				/>
				{#if $errors.name?.[0]}
					<HelperText invalid>{$errors.name[0]}</HelperText>
				{/if}
			</div>
		</div>

		<div class="space-y-1.5">
			<Label for="category-description">Deskripsi (Opsional)</Label>
			<Textarea
				id="category-description"
				name="description"
				bind:value={$form.description}
				placeholder="Keterangan ruang lingkup kategori..."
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
				{isEditing ? 'Simpan Perubahan' : 'Tambah Kategori'}
			</Button>
		</div>
	</form>
</Dialog>
