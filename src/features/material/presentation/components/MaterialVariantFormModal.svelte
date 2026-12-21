<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { NumberField } from 'dystopia-linear-lib/components/number-field';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { Switch } from 'dystopia-linear-lib/components/switch';
	import { Tabs, TabsContent, TabsList, TabsTrigger } from 'dystopia-linear-lib/components/tabs';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconLock from '~icons/lucide/lock';
	import IconSparkles from '~icons/lucide/sparkles';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { MaterialVariant } from '../../domain/material.entity';
	import { useVariantForm } from '../hooks/use-variant-form.svelte';

	interface MaterialVariantFormModalProps {
		open: boolean;
		variant: MaterialVariant | null;
		presetProductId?: string | null;
	}

	let {
		open = $bindable(false),
		variant,
		presetProductId = null
	}: MaterialVariantFormModalProps = $props();

	let activeSection = $state<'general' | 'conversions'>('general');

	const variantForm = useVariantForm({
		onSuccess: () => {
			open = false;
		}
	});

	const {
		form,
		errors,
		enhance,
		submitting,
		productLookupQuery,
		uomLookupQuery,
		openCreate,
		openEdit,
		addConversionRow,
		removeConversionRow,
		setDefaultPurchase,
		setDefaultSales,
		suggestSku
	} = variantForm;

	const productOptions: ComboboxOption<string>[] = $derived(
		(productLookupQuery.data ?? []).map((p) => ({
			value: p.id,
			label: p.name
		}))
	);

	const uomOptions: ComboboxOption<string>[] = $derived(
		(uomLookupQuery.data ?? []).map((u) => ({
			value: u.id,
			label: u.name
		}))
	);

	const selectedProduct = $derived(
		(productLookupQuery.data ?? []).find((p) => p.id === $form.productId)
	);

	const selectedBaseUomName = $derived(
		(uomLookupQuery.data ?? []).find((u) => u.id === $form.baseUomId)?.name ?? 'Satuan Dasar'
	);

	$effect(() => {
		if (!open) return;
		const target = variant;
		const preset = presetProductId ?? undefined;
		untrack(() => {
			activeSection = 'general';
			if (target) openEdit(target);
			else openCreate(preset);
		});
	});
</script>

<Dialog
	bind:open
	classes={{
		trigger: 'hidden',
		overlay: 'bg-overlay! backdrop-blur-sm',
		content: 'max-w-2xl! p-0!',
		title: 'px-surface py-4 pr-12',
		body: 'mt-0!',
		close: 'top-3 right-4'
	}}
>
	{#snippet trigger()}{/snippet}
	{#snippet title()}
		{variantForm.isEditing ? `Edit Item Material: ${variant?.sku ?? ''}` : 'Tambah Item Material'}
	{/snippet}

	<Separator />

	<form method="POST" use:enhance novalidate>
		<div class="max-h-[72vh] overflow-y-auto p-surface">
			<Tabs bind:value={activeSection} variant="underline">
				<TabsList class="mb-4 w-full">
					<TabsTrigger value="general">Info Utama</TabsTrigger>
					<TabsTrigger value="conversions">
						Konversi UoM ({$form.conversions.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="general" class="space-y-4">
					<div class="space-y-1.5">
						<Label for="variant-product" required>Grup Produk</Label>
						<Combobox
							id="variant-product"
							options={productOptions}
							bind:value={$form.productId}
							placeholder="Pilih grup produk..."
							invalid={!!$errors.productId}
							disabled={$submitting || variantForm.isEditing}
						/>
						{#if $errors.productId?.[0]}
							<HelperText invalid>{$errors.productId[0]}</HelperText>
						{/if}
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div class="space-y-1.5">
							<div class="flex items-center justify-between gap-2">
								<Label for="variant-sku" required>SKU</Label>
								{#if !variantForm.isEditing}
									<button
										type="button"
										onclick={() => suggestSku(selectedProduct?.name)}
										class="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
									>
										<IconSparkles class="size-3" />
										<span>Saran SKU</span>
									</button>
								{/if}
							</div>
							<TextField
								id="variant-sku"
								name="sku"
								bind:value={$form.sku}
								placeholder="Contoh: FLX280-320X70"
								invalid={!!$errors.sku}
								disabled={$submitting}
							/>
							{#if $errors.sku?.[0]}
								<HelperText invalid>{$errors.sku[0]}</HelperText>
							{/if}
						</div>

						<div class="space-y-1.5">
							<Label for="variant-name" required>Nama Item / Varian</Label>
							<TextField
								id="variant-name"
								name="variantName"
								bind:value={$form.variantName}
								placeholder="Contoh: 3.2m × 70m Glossy"
								invalid={!!$errors.variantName}
								disabled={$submitting}
							/>
							{#if $errors.variantName?.[0]}
								<HelperText invalid>{$errors.variantName[0]}</HelperText>
							{/if}
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<div class="space-y-1.5">
							<div class="flex items-center gap-1.5">
								<Label for="variant-base-uom" required>Satuan Dasar</Label>
								{#if variantForm.hasTransactions}
									<IconLock class="size-3.5 text-foreground-subtle" />
								{/if}
							</div>
							<Combobox
								id="variant-base-uom"
								options={uomOptions}
								bind:value={$form.baseUomId}
								placeholder="Pilih satuan..."
								invalid={!!$errors.baseUomId}
								disabled={$submitting || variantForm.hasTransactions}
							/>
							{#if variantForm.hasTransactions}
								<HelperText>
									Satuan dasar terkunci karena item sudah memiliki stok/transaksi.
								</HelperText>
							{:else if $errors.baseUomId?.[0]}
								<HelperText invalid>{$errors.baseUomId[0]}</HelperText>
							{/if}
						</div>

						<div class="space-y-1.5">
							<Label for="variant-sell-price" required>Harga Jual Dasar</Label>
							<NumberField
								id="variant-sell-price"
								thousandSeparator
								value={$form.baseSellPrice}
								onValueChange={(v) => ($form.baseSellPrice = v ?? 0)}
								placeholder="0"
								invalid={!!$errors.baseSellPrice}
								disabled={$submitting}
							>
								{#snippet prefix()}
									<Typography variant="small" as="span" class="text-foreground-subtle">
										Rp
									</Typography>
								{/snippet}
							</NumberField>
							{#if $errors.baseSellPrice?.[0]}
								<HelperText invalid>{$errors.baseSellPrice[0]}</HelperText>
							{/if}
						</div>

						<div class="space-y-1.5">
							<Label for="variant-min-stock" required>Stok Minimum</Label>
							<NumberField
								id="variant-min-stock"
								value={$form.minStock}
								onValueChange={(v) => ($form.minStock = v ?? 0)}
								placeholder="0"
								invalid={!!$errors.minStock}
								disabled={$submitting}
							/>
							{#if $errors.minStock?.[0]}
								<HelperText invalid>{$errors.minStock[0]}</HelperText>
							{/if}
						</div>
					</div>
				</TabsContent>

				<TabsContent value="conversions" class="space-y-4">
					<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<Typography variant="body" as="p" class="font-medium text-foreground">
								Satuan Konversi Alternatif
							</Typography>
							<Typography variant="small" as="p" class="text-foreground-subtle">
								Atur konversi dari satuan lain ke {selectedBaseUomName} (contoh: 1 Dus = 4 Roll).
							</Typography>
						</div>

						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={$submitting}
							onclick={addConversionRow}
						>
							<IconCirclePlus class="size-4" />
							Tambah Konversi
						</Button>
					</div>

					{#if typeof $errors.conversions?._errors?.[0] === 'string'}
						<HelperText invalid>{$errors.conversions._errors[0]}</HelperText>
					{/if}

					{#if $form.conversions.length === 0}
						<div class="rounded-lg border border-border bg-surface-subtle p-6 text-center">
							<Typography variant="small" as="p" class="text-foreground-muted">
								Belum ada satuan konversi. Item ini hanya menggunakan satuan dasar ({selectedBaseUomName}).
							</Typography>
						</div>
					{:else}
						<div class="space-y-3">
							{#each $form.conversions as conv, index (index)}
								<div class="rounded-lg border border-border bg-surface p-3.5">
									<div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
										<div class="space-y-1 sm:col-span-4">
											<Label required>Satuan</Label>
											<Combobox
												options={uomOptions.filter((u) => u.value !== $form.baseUomId)}
												bind:value={conv.uomId}
												placeholder="Pilih UoM..."
												disabled={$submitting}
											/>
											{#if $errors.conversions?.[index]?.uomId?.[0]}
												<HelperText invalid>{$errors.conversions[index].uomId[0]}</HelperText>
											{/if}
										</div>

										<div class="space-y-1 sm:col-span-3">
											<Label required>Isi ({selectedBaseUomName})</Label>
											<NumberField
												value={conv.conversionFactor}
												onValueChange={(v) => (conv.conversionFactor = v ?? 0)}
												placeholder="1"
												disabled={$submitting}
											/>
											{#if $errors.conversions?.[index]?.conversionFactor?.[0]}
												<HelperText invalid>
													{$errors.conversions[index].conversionFactor[0]}
												</HelperText>
											{/if}
										</div>

										<div class="space-y-1 sm:col-span-4">
											<Label>Harga Jual (Opsional)</Label>
											<NumberField
												thousandSeparator
												value={conv.sellPrice ?? undefined}
												onValueChange={(v) => (conv.sellPrice = v ?? null)}
												placeholder="Otomatis"
												disabled={$submitting}
											>
												{#snippet prefix()}
													<Typography variant="small" as="span" class="text-foreground-subtle">
														Rp
													</Typography>
												{/snippet}
											</NumberField>
										</div>

										<div class="flex items-end justify-end sm:col-span-1">
											<Button
												type="button"
												variant="ghost"
												size="sm"
												aria-label="Hapus konversi"
												disabled={$submitting}
												onclick={() => removeConversionRow(index)}
												class="text-danger hover:bg-danger/10 hover:text-danger"
											>
												<IconTrash2 class="size-4" />
											</Button>
										</div>
									</div>

									<div class="mt-3 flex flex-wrap items-center gap-6 border-t border-border pt-2.5">
										<label
											class="flex cursor-pointer items-center gap-2 text-xs text-foreground-muted"
										>
											<Switch
												checked={conv.isDefaultPurchase}
												disabled={$submitting}
												onchange={(e) => setDefaultPurchase(index, e.currentTarget.checked)}
											/>
											<span>Default Pembelian (PO)</span>
										</label>

										<label
											class="flex cursor-pointer items-center gap-2 text-xs text-foreground-muted"
										>
											<Switch
												checked={conv.isDefaultSales}
												disabled={$submitting}
												onchange={(e) => setDefaultSales(index, e.currentTarget.checked)}
											/>
											<span>Default Penjualan (SO)</span>
										</label>
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</TabsContent>
			</Tabs>
		</div>

		<Separator />

		<div class="flex justify-end gap-cozy px-surface py-4">
			<Button type="button" variant="outline" disabled={$submitting} onclick={() => (open = false)}>
				Batal
			</Button>
			<Button type="submit" isLoading={$submitting}>
				{variantForm.isEditing ? 'Simpan Perubahan' : 'Simpan Item'}
			</Button>
		</div>
	</form>
</Dialog>
