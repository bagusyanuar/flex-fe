<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { Tooltip } from 'dystopia-linear-lib/components/tooltip';
	import IconInfo from '~icons/lucide/info';
	import type { Category } from '../../domain/category.entity';
	import { useCategoryForm } from '../hooks/use-category-form.svelte';

	interface CategoryFormModalProps {
		open: boolean;
		category: Category | null;
	}

	let { open = $bindable(false), category }: CategoryFormModalProps = $props();

	const { form, errors, enhance, submitting, isEditing, parentOptions, openCreate, openEdit } =
		useCategoryForm({
			onSuccess: () => {
				open = false;
			}
		});

	const parentComboboxOptions: ComboboxOption<string>[] = $derived(
		parentOptions.map((option) => ({
			value: option.id,
			label: option.name
		}))
	);

	$effect(() => {
		if (!open) return;
		const target = category;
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
	{#snippet title()}Form Kategori{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="space-y-4 p-surface">
			<div class="space-y-1.5">
				<Label for="category-name" required>Nama</Label>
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

			<div class="space-y-1.5">
				<div class="flex items-center gap-1.5">
					<Label for="category-parent">Induk Kategori</Label>
					<Tooltip
						content="Pilih kategori induk untuk mengelompokkan kategori ini sebagai sub-kategori. Kosongkan jika ingin menjadikannya kategori utama."
						delayDuration={200}
						showArrow
						classes={{ content: 'max-w-xs' }}
					>
						<button
							type="button"
							aria-label="Informasi Induk Kategori"
							class="inline-flex size-4 cursor-help items-center justify-center rounded-full text-foreground-subtle transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						>
							<IconInfo class="size-3.5" />
						</button>
					</Tooltip>
				</div>
				<Combobox
					id="category-parent"
					name="parentId"
					options={parentComboboxOptions}
					value={$form.parentId || undefined}
					onValueChange={(next) => {
						$form.parentId = typeof next === 'string' ? next : '';
					}}
					clearable
					disabled={$submitting}
					labels={{
						placeholder: 'Tanpa Induk (Kategori Utama)',
						searchPlaceholder: 'Cari kategori induk...',
						empty: 'Kategori tidak ditemukan',
						clearSelection: 'Hapus pilihan'
					}}
				/>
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
		</div>

		<Separator />

		<div class="flex justify-end gap-cozy px-surface py-4">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={$submitting}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting} disabled={$submitting}>
				{isEditing ? 'Simpan Perubahan' : 'Tambah Kategori'}
			</Button>
		</div>
	</form>
</Dialog>
