<script lang="ts">
	import { untrack } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';
	import { Badge } from 'dystopia-linear-lib/components/badge';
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
	import IconCircleCheck from '~icons/lucide/circle-check';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconLayers from '~icons/lucide/layers';
	import IconPackage from '~icons/lucide/package';
	import IconSparkles from '~icons/lucide/sparkles';
	import IconTag from '~icons/lucide/tag';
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
						<HelperText invalid class="text-xs">{$updateErrors.name[0]}</HelperText>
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
							<HelperText invalid class="text-xs">{$updateErrors.categoryId[0]}</HelperText>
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
							<HelperText invalid class="text-xs">{$updateErrors.brandId[0]}</HelperText>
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
					class="h-10!"
				>
					Batal
				</Button>
				<Button type="submit" isLoading={$updateSubmitting} class="h-10! border border-transparent">
					Simpan Perubahan
				</Button>
			</div>
		</form>
	{:else}
		<form method="POST" use:createEnhance novalidate>
			<!-- Stepper Header -->
			<div class="border-b border-border bg-surface-subtle/60 px-surface py-3.5">
				<div class="relative mx-auto flex max-w-sm items-start justify-between">
					<!-- Connector Track -->
					<div
						class="pointer-events-none absolute top-3 right-16 left-16 h-1 overflow-hidden rounded-full bg-border"
						aria-hidden="true"
					>
						<div
							class={`h-full rounded-full bg-primary transition-all duration-300 ease-out ${
								productForm.currentStep === 2 ? 'w-full' : 'w-0'
							}`}
						></div>
					</div>

					<!-- Step 1 -->
					<button
						type="button"
						onclick={() => prevStep()}
						disabled={productForm.currentStep === 1 || $createSubmitting}
						class="group relative z-10 flex w-32 cursor-pointer flex-col items-center gap-2 text-center focus-visible:outline-none disabled:cursor-default"
					>
						<span
							class={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200 ${
								productForm.currentStep === 1
									? 'bg-primary text-primary-foreground ring-4 ring-primary/15'
									: 'bg-primary text-primary-foreground group-hover:ring-4 group-hover:ring-primary/15'
							} group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2`}
						>
							{#if productForm.currentStep === 2}
								<IconCheck class="size-3.5" />
							{:else}
								1
							{/if}
						</span>
						<Typography
							variant="small"
							as="span"
							class={productForm.currentStep === 1
								? 'font-medium text-foreground!'
								: 'font-medium text-foreground-muted! transition-colors group-hover:text-foreground!'}
						>
							Info Grup Produk
						</Typography>
					</button>

					<!-- Step 2 -->
					<div class="relative z-10 flex w-32 flex-col items-center gap-2 text-center">
						<span
							class={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200 ${
								productForm.currentStep === 2
									? 'bg-primary text-primary-foreground ring-4 ring-primary/15'
									: 'border border-border bg-surface text-foreground-subtle'
							}`}
						>
							2
						</span>
						<Typography
							variant="small"
							as="span"
							class={productForm.currentStep === 2
								? 'font-medium text-foreground!'
								: 'text-foreground-subtle!'}
						>
							Item Material Awal
						</Typography>
					</div>
				</div>
			</div>

			<div class="max-h-[65vh] overflow-y-auto p-surface">
				{#if productForm.currentStep === 1}
					<div in:fly={{ x: -12, duration: 160, easing: cubicOut }} class="space-y-4">
						<div class="space-y-1.5">
							<Label for="create-product-name" required>Nama</Label>
							<TextField
								id="create-product-name"
								bind:value={$createForm.name}
								placeholder="Contoh: Flexi Frontlit 280gsm"
								invalid={!!$createErrors.name}
								disabled={$createSubmitting}
							/>
							{#if $createErrors.name?.[0]}
								<HelperText invalid class="text-xs">{$createErrors.name[0]}</HelperText>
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
									<HelperText invalid class="text-xs">{$createErrors.categoryId[0]}</HelperText>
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
									<HelperText invalid class="text-xs">{$createErrors.brandId[0]}</HelperText>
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
						<!-- Product Context Card -->
						<div
							class="flex items-center gap-3 rounded-lg border border-border bg-surface-subtle p-3.5"
						>
							<div
								class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
							>
								<IconPackage class="size-4" />
							</div>
							<div class="min-w-0 space-y-1">
								<Typography variant="body" as="p" class="truncate font-semibold text-foreground!">
									{$createForm.name}
								</Typography>
								<div class="flex flex-wrap items-center gap-1.5">
									<Badge variant="outline" class="border-primary/25 bg-primary/10 text-primary">
										<IconLayers class="size-3 shrink-0" />
										{selectedCategoryName}
									</Badge>
									<Badge
										variant="outline"
										class="border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300"
									>
										<IconTag class="size-3 shrink-0" />
										{selectedBrandName}
									</Badge>
								</div>
							</div>
						</div>

						<!-- Item List Toolbar -->
						<div class="flex items-center justify-end">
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
								<div
									class="overflow-hidden rounded-lg border border-border bg-surface transition-colors focus-within:border-primary/40"
								>
									<!-- Card Header Strip -->
									<div
										class="flex items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3.5 py-2"
									>
										<div class="flex min-w-0 items-center gap-2">
											<span
												class="inline-flex h-7 shrink-0 items-center rounded-md border border-border bg-surface px-2 text-xs font-medium text-foreground-muted"
											>
												#{index + 1}
											</span>
											{#if variant.variantName.trim()}
												<Typography
													variant="small"
													as="span"
													class="truncate font-medium text-foreground!"
												>
													{variant.variantName}
												</Typography>
											{:else}
												<Typography
													variant="small"
													as="span"
													class="truncate text-foreground-subtle!"
												>
													Item baru
												</Typography>
											{/if}
											{#if variant.sku.trim()}
												<Badge variant="secondary" class="hidden shrink-0 sm:inline-flex">
													{variant.sku}
												</Badge>
											{/if}
										</div>

										{#if $createForm.variants.length > 1}
											<Button
												type="button"
												variant="ghost"
												size="sm"
												aria-label={`Hapus baris #${index + 1}`}
												title={`Hapus baris #${index + 1}`}
												disabled={$createSubmitting}
												onclick={() => removeVariantRow(index)}
												class="size-7 shrink-0 p-0! text-danger hover:bg-danger/10 hover:text-danger"
											>
												<IconTrash2 class="size-4" />
											</Button>
										{/if}
									</div>

									<!-- Card Body -->
									<div class="p-3.5">
										<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
											<div class="space-y-1">
												<Label required>SKU</Label>
												<TextField
													bind:value={variant.sku}
													placeholder="Contoh: FLX280-220X70"
													invalid={!!$createErrors.variants?.[index]?.sku}
													disabled={$createSubmitting}
												>
													{#snippet suffix()}
														<button
															type="button"
															disabled={$createSubmitting}
															onclick={() => suggestVariantSku(index)}
															class="inline-flex cursor-pointer items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
														>
															<IconSparkles class="size-3!" />
															<span>Saran</span>
														</button>
													{/snippet}
												</TextField>
												{#if $createErrors.variants?.[index]?.sku?.[0]}
													<HelperText invalid class="text-xs">
														{$createErrors.variants[index].sku[0]}
													</HelperText>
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
													<HelperText invalid class="text-xs">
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
													<HelperText invalid class="text-xs">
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
						<Button
							type="button"
							variant="outline"
							disabled={$createSubmitting}
							onclick={prevStep}
							class="h-10!"
						>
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
						class="h-10!"
					>
						Batal
					</Button>
					{#if productForm.currentStep === 1}
						<Button type="button" onclick={nextStep} class="h-10! border border-transparent">
							Lanjut
							<IconArrowRight class="size-4" />
						</Button>
					{:else}
						<Button
							type="submit"
							isLoading={$createSubmitting}
							class="h-10! border border-transparent"
						>
							<IconCircleCheck class="size-4" />
							Simpan
						</Button>
					{/if}
				</div>
			</div>
		</form>
	{/if}
</Dialog>
