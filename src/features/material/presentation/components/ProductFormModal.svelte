<script lang="ts">
	import { untrack } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { NumberField } from 'dystopia-linear-lib/components/number-field';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconArrowLeft from '~icons/lucide/arrow-left';
	import IconArrowRight from '~icons/lucide/arrow-right';
	import IconCheck from '~icons/lucide/check';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconSparkles from '~icons/lucide/sparkles';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { ProductSummary } from '../../domain/material.entity';
	import { useProductForm } from '../hooks/use-product-form.svelte';

	interface ProductFormModalProps {
		open: boolean;
		product: ProductSummary | null;
	}

	let { open = $bindable(false), product }: ProductFormModalProps = $props();

	const productForm = useProductForm({
		onSuccess: () => {
			open = false;
		}
	});

	const {
		createForm,
		createErrors,
		createEnhance,
		createSubmitting,
		updateForm,
		updateErrors,
		updateEnhance,
		updateSubmitting,
		categoryLookupQuery,
		brandLookupQuery,
		uomLookupQuery,
		openCreate,
		openEdit,
		nextStep,
		prevStep,
		suggestVariantSku,
		addVariantRow,
		removeVariantRow
	} = productForm;

	const categoryOptions: ComboboxOption<string>[] = $derived(
		(categoryLookupQuery.data ?? []).map((c) => ({
			value: c.id,
			label: c.name
		}))
	);

	const brandOptions: ComboboxOption<string>[] = $derived(
		(brandLookupQuery.data ?? []).map((b) => ({
			value: b.id,
			label: b.name
		}))
	);

	const uomOptions: ComboboxOption<string>[] = $derived(
		(uomLookupQuery.data ?? []).map((u) => ({
			value: u.id,
			label: u.name
		}))
	);

	const selectedCategoryName = $derived(
		categoryOptions.find((c) => c.value === $createForm.categoryId)?.label ?? '-'
	);

	const selectedBrandName = $derived(
		brandOptions.find((b) => b.value === $createForm.brandId)?.label ?? '-'
	);

	$effect(() => {
		if (!open) return;
		const target = product;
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
		content: 'max-w-3xl! p-0!',
		title: 'px-surface py-4 pr-12',
		body: 'mt-0!',
		close: 'top-3 right-4'
	}}
>
	{#snippet trigger()}{/snippet}
	{#snippet title()}
		{productForm.isEditing
			? `Edit Grup Produk: ${product?.name ?? ''}`
			: 'Tambah Grup Produk & Item'}
	{/snippet}

	<Separator />

	{#if productForm.isEditing}
		<form method="POST" use:updateEnhance novalidate>
			<div class="max-h-[72vh] space-y-4 overflow-y-auto p-surface">
				<div class="space-y-1.5">
					<Label for="edit-product-name" required>Nama Produk</Label>
					<TextField
						id="edit-product-name"
						bind:value={$updateForm.name}
						placeholder="Contoh: Flexi Frontlit 280gsm"
						invalid={!!$updateErrors.name}
						disabled={$updateSubmitting}
					/>
					{#if $updateErrors.name?.[0]}
						<HelperText invalid>{$updateErrors.name[0]}</HelperText>
					{/if}
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div class="space-y-1.5">
						<Label for="edit-product-category" required>Kategori</Label>
						<Combobox
							id="edit-product-category"
							options={categoryOptions}
							bind:value={$updateForm.categoryId}
							placeholder="Pilih kategori..."
							invalid={!!$updateErrors.categoryId}
							disabled={$updateSubmitting}
						/>
						{#if $updateErrors.categoryId?.[0]}
							<HelperText invalid>{$updateErrors.categoryId[0]}</HelperText>
						{/if}
					</div>

					<div class="space-y-1.5">
						<Label for="edit-product-brand" required>Brand</Label>
						<Combobox
							id="edit-product-brand"
							options={brandOptions}
							bind:value={$updateForm.brandId}
							placeholder="Pilih brand..."
							invalid={!!$updateErrors.brandId}
							disabled={$updateSubmitting}
						/>
						{#if $updateErrors.brandId?.[0]}
							<HelperText invalid>{$updateErrors.brandId[0]}</HelperText>
						{/if}
					</div>
				</div>

				<div class="space-y-1.5">
					<Label for="edit-product-desc">Deskripsi</Label>
					<Textarea
						id="edit-product-desc"
						bind:value={$updateForm.description}
						rows={3}
						placeholder="Catatan umum grup produk (opsional)"
						disabled={$updateSubmitting}
					/>
				</div>
			</div>

			<Separator />

			<div class="flex justify-end gap-cozy px-surface py-4">
				<Button
					type="button"
					variant="outline"
					disabled={$updateSubmitting}
					onclick={() => (open = false)}
				>
					Batal
				</Button>
				<Button type="submit" isLoading={$updateSubmitting}>Simpan Perubahan</Button>
			</div>
		</form>
	{:else}
		<form method="POST" use:createEnhance novalidate>
			<!-- Stepper Header -->
			<div class="border-b border-border bg-surface-subtle/60 px-surface py-3">
				<div class="flex items-center gap-3">
					<button
						type="button"
						onclick={() => prevStep()}
						disabled={productForm.currentStep === 1 || $createSubmitting}
						class="flex cursor-pointer items-center gap-2 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default"
					>
						<span
							class={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
								productForm.currentStep === 2
									? 'bg-primary text-primary-foreground'
									: 'border-2 border-primary bg-surface text-primary'
							}`}
						>
							{#if productForm.currentStep === 2}
								<IconCheck class="size-3.5" />
							{:else}
								1
							{/if}
						</span>
						<span
							class={`text-xs font-medium ${
								productForm.currentStep === 1 ? 'text-foreground' : 'text-foreground-muted'
							}`}
						>
							Info Grup Produk
						</span>
					</button>

					<div
						class={`h-px flex-1 transition-colors ${
							productForm.currentStep === 2 ? 'bg-primary' : 'bg-border'
						}`}
					></div>

					<div class="flex items-center gap-2">
						<span
							class={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
								productForm.currentStep === 2
									? 'border-2 border-primary bg-surface text-primary'
									: 'border border-border bg-surface text-foreground-subtle'
							}`}
						>
							2
						</span>
						<span
							class={`text-xs font-medium ${
								productForm.currentStep === 2 ? 'text-foreground' : 'text-foreground-subtle'
							}`}
						>
							Item Material Awal
						</span>
					</div>
				</div>
			</div>

			<div class="max-h-[65vh] overflow-y-auto p-surface">
				{#if productForm.currentStep === 1}
					<div in:fly={{ x: -12, duration: 160, easing: cubicOut }} class="space-y-4">
						<div class="space-y-1.5">
							<Label for="create-product-name" required>Nama Produk</Label>
							<TextField
								id="create-product-name"
								bind:value={$createForm.name}
								placeholder="Contoh: Flexi Frontlit 280gsm"
								invalid={!!$createErrors.name}
								disabled={$createSubmitting}
							/>
							{#if $createErrors.name?.[0]}
								<HelperText invalid>{$createErrors.name[0]}</HelperText>
							{/if}
						</div>

						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div class="space-y-1.5">
								<Label for="create-product-category" required>Kategori</Label>
								<Combobox
									id="create-product-category"
									options={categoryOptions}
									bind:value={$createForm.categoryId}
									placeholder="Pilih kategori..."
									invalid={!!$createErrors.categoryId}
									disabled={$createSubmitting}
								/>
								{#if $createErrors.categoryId?.[0]}
									<HelperText invalid>{$createErrors.categoryId[0]}</HelperText>
								{/if}
							</div>

							<div class="space-y-1.5">
								<Label for="create-product-brand" required>Brand</Label>
								<Combobox
									id="create-product-brand"
									options={brandOptions}
									bind:value={$createForm.brandId}
									placeholder="Pilih brand..."
									invalid={!!$createErrors.brandId}
									disabled={$createSubmitting}
								/>
								{#if $createErrors.brandId?.[0]}
									<HelperText invalid>{$createErrors.brandId[0]}</HelperText>
								{/if}
							</div>
						</div>

						<div class="space-y-1.5">
							<Label for="create-product-desc">Deskripsi</Label>
							<Textarea
								id="create-product-desc"
								bind:value={$createForm.description}
								rows={3}
								placeholder="Catatan umum grup produk (opsional)"
								disabled={$createSubmitting}
							/>
						</div>
					</div>
				{:else}
					<div in:fly={{ x: 12, duration: 160, easing: cubicOut }} class="space-y-4">
						<div
							class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-subtle px-3.5 py-2.5"
						>
							<div class="min-w-0">
								<Typography variant="small" as="p" class="truncate font-medium text-foreground">
									{$createForm.name}
								</Typography>
								<Typography variant="small" as="p" class="truncate text-foreground-muted">
									{selectedCategoryName} · {selectedBrandName}
								</Typography>
							</div>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={$createSubmitting}
								onclick={addVariantRow}
							>
								<IconCirclePlus class="size-4" />
								Tambah Baris Item
							</Button>
						</div>

						<div class="space-y-3">
							{#each $createForm.variants as variant, index (index)}
								<div class="rounded-lg border border-border bg-surface p-3.5">
									<div class="mb-2.5 flex items-center justify-between">
										<Typography variant="small" as="span" class="font-medium text-foreground">
											Item #{index + 1}
										</Typography>
										{#if $createForm.variants.length > 1}
											<Button
												type="button"
												variant="ghost"
												size="sm"
												disabled={$createSubmitting}
												onclick={() => removeVariantRow(index)}
												class="text-danger hover:bg-danger/10 hover:text-danger"
											>
												<IconTrash2 class="size-3.5" />
												Hapus
											</Button>
										{/if}
									</div>

									<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
										<div class="space-y-1">
											<div class="flex items-center justify-between gap-2">
												<Label required>SKU</Label>
												<button
													type="button"
													onclick={() => suggestVariantSku(index)}
													class="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
												>
													<IconSparkles class="size-3" />
													<span>Saran SKU</span>
												</button>
											</div>
											<TextField
												bind:value={variant.sku}
												placeholder="Contoh: FLX280-220X70"
												invalid={!!$createErrors.variants?.[index]?.sku}
												disabled={$createSubmitting}
											/>
											{#if $createErrors.variants?.[index]?.sku?.[0]}
												<HelperText invalid>{$createErrors.variants[index].sku[0]}</HelperText>
											{/if}
										</div>

										<div class="space-y-1">
											<Label required>Nama Item / Varian</Label>
											<TextField
												bind:value={variant.variantName}
												placeholder="Contoh: 2.2m × 70m Glossy"
												invalid={!!$createErrors.variants?.[index]?.variantName}
												disabled={$createSubmitting}
											/>
											{#if $createErrors.variants?.[index]?.variantName?.[0]}
												<HelperText invalid>
													{$createErrors.variants[index].variantName[0]}
												</HelperText>
											{/if}
										</div>
									</div>

									<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
										<div class="space-y-1">
											<Label required>Satuan Dasar</Label>
											<Combobox
												options={uomOptions}
												bind:value={variant.baseUomId}
												placeholder="Pilih UoM..."
												invalid={!!$createErrors.variants?.[index]?.baseUomId}
												disabled={$createSubmitting}
											/>
											{#if $createErrors.variants?.[index]?.baseUomId?.[0]}
												<HelperText invalid>
													{$createErrors.variants[index].baseUomId[0]}
												</HelperText>
											{/if}
										</div>

										<div class="space-y-1">
											<Label required>Harga Jual Dasar</Label>
											<NumberField
												thousandSeparator
												value={variant.baseSellPrice}
												onValueChange={(v) => (variant.baseSellPrice = v ?? 0)}
												placeholder="0"
												disabled={$createSubmitting}
											>
												{#snippet prefix()}
													<Typography variant="small" as="span" class="text-foreground-subtle">
														Rp
													</Typography>
												{/snippet}
											</NumberField>
										</div>

										<div class="space-y-1">
											<Label required>Stok Min</Label>
											<NumberField
												value={variant.minStock}
												onValueChange={(v) => (variant.minStock = v ?? 0)}
												placeholder="0"
												disabled={$createSubmitting}
											/>
										</div>
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<Separator />

			<div class="flex items-center justify-between gap-cozy px-surface py-4">
				<div>
					{#if productForm.currentStep === 2}
						<Button type="button" variant="outline" disabled={$createSubmitting} onclick={prevStep}>
							<IconArrowLeft class="size-4" />
							Kembali
						</Button>
					{/if}
				</div>

				<div class="flex items-center gap-cozy">
					<Button
						type="button"
						variant="outline"
						disabled={$createSubmitting}
						onclick={() => (open = false)}
					>
						Batal
					</Button>
					{#if productForm.currentStep === 1}
						<Button type="button" onclick={nextStep}>
							Lanjut
							<IconArrowRight class="size-4" />
						</Button>
					{:else}
						<Button type="submit" isLoading={$createSubmitting}>Simpan Produk &amp; Item</Button>
					{/if}
				</div>
			</div>
		</form>
	{/if}
</Dialog>
