<script lang="ts">
	import { parseDate } from '@internationalized/date';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card } from 'dystopia-linear-lib/components/card';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { DatePicker } from 'dystopia-linear-lib/components/date-picker';
	import { EmptyState } from 'dystopia-linear-lib/components/empty-state';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { NumberField } from 'dystopia-linear-lib/components/number-field';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { Skeleton } from 'dystopia-linear-lib/components/skeleton';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from 'dystopia-linear-lib/components/table';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconChevronLeft from '~icons/lucide/chevron-left';
	import IconFileEdit from '~icons/lucide/file-edit';
	import IconFileText from '~icons/lucide/file-text';
	import IconPackagePlus from '~icons/lucide/package-plus';
	import IconPlus from '~icons/lucide/plus';
	import IconSave from '~icons/lucide/save';
	import IconShoppingBag from '~icons/lucide/shopping-bag';
	import IconStore from '~icons/lucide/store';
	import IconTrash2 from '~icons/lucide/trash-2';
	import IconTruck from '~icons/lucide/truck';
	import IconWallet from '~icons/lucide/wallet';
	import type { PurchasePaymentMethod } from '../../domain/purchase.entity';
	import PurchaseConfirmDialog from '../components/PurchaseConfirmDialog.svelte';
	import PurchasePaymentBadge from '../components/PurchasePaymentBadge.svelte';
	import { usePurchaseForm } from '../hooks/use-purchase-form.svelte';
	import { formatIdr, PURCHASE_PAYMENT_METHOD_LABELS } from '../utils/purchase-format';

	interface Props {
		purchaseId?: string;
	}

	let { purchaseId }: Props = $props();

	const formState = usePurchaseForm(() => purchaseId);
	const isEditMode = $derived(Boolean(purchaseId));

	const draftUomOptions = $derived(
		formState.getUomOptionsForMaterial(formState.draftItem.materialId)
	);
	const draftSelectedUom = $derived(
		draftUomOptions.find((u) => u.uomId === formState.draftItem.uomId)
	);
	const draftSelectedMat = $derived(formState.getMaterialById(formState.draftItem.materialId));
	const draftLineSubtotal = $derived(formState.getLineSubtotal(formState.draftItem));

	const materialComboboxOptions = $derived<ComboboxOption<string>[]>(
		formState.materialCatalog.map((mat) => ({
			value: mat.id,
			label: `${mat.sku} — ${mat.productName} (${mat.variantName})`,
			keywords: [mat.sku, mat.productName, mat.variantName, mat.brandName, mat.categoryName]
		}))
	);

	const uomComboboxOptions = $derived<ComboboxOption<string>[]>(
		draftUomOptions.map((u) => ({
			value: u.uomId,
			label:
				u.conversionFactor > 1 && draftSelectedMat
					? `${u.uomName} (1 = ${u.conversionFactor} ${draftSelectedMat.baseUomName})`
					: u.uomName
		}))
	);

	const supplierComboboxOptions = $derived<ComboboxOption<string>[]>(
		formState.supplierOptions.map((sup) => ({
			value: sup.id,
			label: sup.name
		}))
	);

	const paymentMethodComboboxOptions: ComboboxOption<string>[] = [
		{ value: 'CASH', label: PURCHASE_PAYMENT_METHOD_LABELS.CASH },
		{ value: 'TRANSFER', label: PURCHASE_PAYMENT_METHOD_LABELS.TRANSFER }
	];

	const purchaseDateValue = $derived.by(() => {
		if (!formState.purchaseDate) return undefined;
		try {
			return parseDate(formState.purchaseDate);
		} catch {
			return undefined;
		}
	});
</script>

<div class="flex w-full flex-col gap-6">
	<header class="flex items-start gap-3.5">
		<Button
			variant="outline"
			size="md"
			class="size-10 shrink-0 px-0!"
			aria-label="Kembali ke Daftar Pembelian"
			onclick={() => goto(resolve('/(app)/purchasing'))}
		>
			<IconChevronLeft class="size-5 shrink-0" />
		</Button>
		<div class="space-y-1">
			<Typography variant="h2" as="h1">
				{isEditMode ? 'Edit Draft Pembelian' : 'Buat Pembelian Baru'}
			</Typography>
			<Typography variant="muted" as="p">
				Catat pembelian bahan dari supplier. Konfirmasi akan langsung menambah stok gudang sesuai
				konversi UoM.
			</Typography>
		</div>
	</header>

	{#if isEditMode && formState.existingQuery.isPending}
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="space-y-4 lg:col-span-7">
				<Skeleton class="h-56 w-full" />
				<Skeleton class="h-64 w-full" />
			</div>
			<div class="space-y-4 lg:col-span-5">
				<Skeleton class="h-64 w-full" />
				<Skeleton class="h-64 w-full" />
			</div>
		</div>
	{:else if isEditMode && formState.existingQuery.isError}
		<Alert variant="danger">
			{#snippet icon()}
				<IconAlertCircle class="size-4" />
			{/snippet}
			{#snippet title()}
				Gagal memuat draft pembelian
			{/snippet}
			{#snippet description()}
				{formState.existingQuery.error instanceof Error
					? formState.existingQuery.error.message
					: 'Data draft tidak ditemukan.'}
			{/snippet}
		</Alert>
	{:else}
		{#if formState.validationError}
			<Alert variant="danger">
				{#snippet icon()}
					<IconAlertCircle class="size-4" />
				{/snippet}
				{#snippet title()}
					Periksa kembali isian pembelian
				{/snippet}
				{#snippet description()}
					{formState.validationError}
				{/snippet}
			</Alert>
		{/if}

		<!-- Split Pane Layout: Kiri (1 Panel Form Item + Table Keranjang), Kanan (Info Transaksi & Summary) -->
		<div class="grid items-start gap-6 lg:grid-cols-12">
			<!-- PANE KIRI -->
			<div class="space-y-6 lg:col-span-7">
				<!-- Panel Form Tambah Item ke Keranjang -->
				<Card class="overflow-hidden">
					<div class="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
						<div class="flex items-center gap-2">
							<IconPackagePlus class="size-4 shrink-0 text-primary" />
							<Typography variant="h4" as="h2" class="text-primary!">
								{formState.editingRowKey ? 'Edit Item' : 'Form Item'}
							</Typography>
						</div>
						{#if formState.editingRowKey}
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onclick={() => formState.cancelEditCartItem()}
							>
								Batal Edit
							</Button>
						{/if}
					</div>

					<div class="space-y-4 p-5">
						<div class="grid gap-4 sm:grid-cols-12">
							<!-- Baris 1: Material / Varian SKU fullwidth -->
							<div class="space-y-1.5 sm:col-span-12">
								<Label for="draft-material" required>SKU</Label>
								<Combobox
									id="draft-material"
									options={materialComboboxOptions}
									value={formState.draftItem.materialId || undefined}
									invalid={Boolean(formState.itemFieldErrors.materialId)}
									onValueChange={(val) =>
										formState.handleSelectDraftMaterial(typeof val === 'string' ? val : '')}
									labels={{
										placeholder: 'Pilih material...',
										searchPlaceholder: 'Cari SKU atau nama bahan...',
										empty: 'Material tidak ditemukan.'
									}}
									clearable
								/>
								{#if formState.itemFieldErrors.materialId}
									<HelperText invalid class="text-xs">
										{formState.itemFieldErrors.materialId}
									</HelperText>
								{/if}
							</div>

							<!-- Baris 2: Satuan & Qty (bagi 2) -->
							<div class="space-y-1.5 sm:col-span-6">
								<Label for="draft-uom" required>Satuan</Label>
								<Combobox
									id="draft-uom"
									options={uomComboboxOptions}
									value={formState.draftItem.uomId || undefined}
									disabled={!formState.draftItem.materialId}
									invalid={Boolean(formState.itemFieldErrors.uomId)}
									onValueChange={(val) => {
										formState.draftItem.uomId = typeof val === 'string' ? val : '';
										formState.clearItemFieldError('uomId');
									}}
									labels={{
										placeholder: formState.draftItem.materialId ? 'Pilih satuan' : 'Pilih material',
										searchPlaceholder: 'Cari satuan...',
										empty: 'Satuan tidak tersedia.'
									}}
								/>
								{#if formState.itemFieldErrors.uomId}
									<HelperText invalid class="text-xs">
										{formState.itemFieldErrors.uomId}
									</HelperText>
								{:else if draftSelectedUom && draftSelectedMat && !draftSelectedUom.isBase}
									<Typography variant="small" class="block text-primary">
										1 {draftSelectedUom.uomName} = {draftSelectedUom.conversionFactor}
										{draftSelectedMat.baseUomName}
									</Typography>
								{/if}
							</div>

							<div class="space-y-1.5 sm:col-span-6">
								<Label for="draft-qty" required>Qty</Label>
								<NumberField
									id="draft-qty"
									bind:value={formState.draftItem.qty}
									onValueChange={() => formState.clearItemFieldError('qty')}
									thousandSeparator
									placeholder="1"
									invalid={Boolean(formState.itemFieldErrors.qty)}
									classes={{ input: 'tabular-nums' }}
									required
								/>
								{#if formState.itemFieldErrors.qty}
									<HelperText invalid class="text-xs">
										{formState.itemFieldErrors.qty}
									</HelperText>
								{/if}
							</div>

							<!-- Baris 3: Harga Satuan & Diskon Item (bagi 2) -->
							<div class="space-y-1.5 sm:col-span-6">
								<Label for="draft-price" required>Harga Satuan</Label>
								<NumberField
									id="draft-price"
									bind:value={formState.draftItem.unitPrice}
									onValueChange={() => formState.clearItemFieldError('unitPrice')}
									thousandSeparator
									placeholder="Isi harga nota"
									invalid={Boolean(formState.itemFieldErrors.unitPrice)}
									classes={{ input: 'text-right tabular-nums' }}
									required
								>
									{#snippet prefix()}
										<span class="text-xs font-medium text-foreground-subtle">Rp</span>
									{/snippet}
								</NumberField>
								{#if formState.itemFieldErrors.unitPrice}
									<HelperText invalid class="text-xs">
										{formState.itemFieldErrors.unitPrice}
									</HelperText>
								{/if}
							</div>

							<div class="space-y-1.5 sm:col-span-6">
								<Label for="draft-discount">Diskon Item</Label>
								<NumberField
									id="draft-discount"
									bind:value={formState.draftItem.discountAmount}
									onValueChange={() => formState.clearItemFieldError('discountAmount')}
									thousandSeparator
									placeholder="0"
									invalid={Boolean(formState.itemFieldErrors.discountAmount)}
									classes={{ input: 'text-right tabular-nums' }}
								>
									{#snippet prefix()}
										<span class="text-xs font-medium text-foreground-subtle">Rp</span>
									{/snippet}
								</NumberField>
								{#if formState.itemFieldErrors.discountAmount}
									<HelperText invalid class="text-xs">
										{formState.itemFieldErrors.discountAmount}
									</HelperText>
								{/if}
							</div>

							<!-- Baris 4: Textarea Keterangan fullwidth -->
							<div class="space-y-1.5 sm:col-span-12">
								<Label for="draft-notes">Keterangan (Opsional)</Label>
								<Textarea
									id="draft-notes"
									bind:value={formState.draftItem.notes}
									rows={2}
									placeholder="Tambahkan catatan atau keterangan item..."
								/>
							</div>
						</div>
					</div>

					<div
						class="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5"
					>
						<div class="flex items-baseline gap-2">
							<Typography variant="small" class="text-foreground-subtle">Subtotal Item</Typography>
							<Typography variant="h4" as="span" class="font-semibold text-foreground tabular-nums">
								{formatIdr(draftLineSubtotal)}
							</Typography>
						</div>

						<Button type="button" onclick={() => formState.addOrUpdateCartItem()}>
							<IconPlus class="size-4" />
							{formState.editingRowKey ? 'Simpan Perubahan Item' : 'Tambah ke Keranjang'}
						</Button>
					</div>
				</Card>

				<!-- Tabel Keranjang Pembelian -->
				<Card class="overflow-hidden">
					<div class="flex items-center justify-between border-b border-border px-5 py-3.5">
						<div class="flex items-center gap-2">
							<IconShoppingBag class="size-4 shrink-0 text-primary" />
							<Typography variant="h4" as="h2" class="text-primary!">
								Keranjang Pembelian ({formState.items.length} item)
							</Typography>
						</div>
					</div>

					{#if formState.items.length === 0}
						<div class="p-8">
							<EmptyState>
								{#snippet icon()}
									<IconShoppingBag class="size-10 text-foreground-subtle" />
								{/snippet}
								{#snippet title()}
									<Typography variant="h4" as="span">Keranjang masih kosong</Typography>
								{/snippet}
								{#snippet description()}
									<Typography variant="muted" as="span">
										Pilih material dan isi harga beli pada panel di atas, lalu klik Tambah ke
										Keranjang.
									</Typography>
								{/snippet}
							</EmptyState>
						</div>
					{:else}
						<Table class="rounded-none! border-0!">
							<TableHeader>
								<TableRow>
									<TableHead class="w-10 text-center">#</TableHead>
									<TableHead>Material / SKU</TableHead>
									<TableHead class="text-right">Qty &amp; Satuan</TableHead>
									<TableHead class="text-right">Harga Satuan</TableHead>
									<TableHead class="text-right">Diskon</TableHead>
									<TableHead class="text-right">Subtotal</TableHead>
									<TableHead class="w-24 text-center">Aksi</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{#each formState.items as row, idx (row.rowKey)}
									{@const mat = formState.getMaterialById(row.materialId)}
									{@const uomOpts = formState.getUomOptionsForMaterial(row.materialId)}
									{@const uom = uomOpts.find((u) => u.uomId === row.uomId)}
									{@const qtyNum = row.qty ?? 0}
									{@const priceNum = row.unitPrice ?? 0}
									{@const discNum = row.discountAmount ?? 0}
									{@const subtotal = formState.getLineSubtotal(row)}
									{@const isEditingRow = formState.editingRowKey === row.rowKey}

									<TableRow class={isEditingRow ? 'bg-primary/5' : ''}>
										<TableCell class="text-center text-xs text-foreground-subtle">
											{idx + 1}
										</TableCell>
										<TableCell>
											<div class="font-medium text-foreground">
												{mat ? `${mat.productName} — ${mat.variantName}` : 'Material'}
											</div>
											<Typography variant="small" class="text-foreground-subtle">
												SKU: {mat?.sku ?? '—'}
												{#if row.notes}
													· {row.notes}
												{/if}
											</Typography>
										</TableCell>
										<TableCell class="text-right tabular-nums">
											<div class="font-medium">
												{qtyNum}
												{uom?.uomName ?? ''}
											</div>
											{#if uom && mat && uom.conversionFactor > 1}
												<Typography variant="small" class="text-primary">
													(+{qtyNum * uom.conversionFactor}
													{mat.baseUomName})
												</Typography>
											{/if}
										</TableCell>
										<TableCell class="text-right tabular-nums">
											{formatIdr(priceNum)}
										</TableCell>
										<TableCell class="text-right tabular-nums">
											{discNum > 0 ? formatIdr(discNum) : '—'}
										</TableCell>
										<TableCell class="text-right font-semibold text-foreground tabular-nums">
											{formatIdr(subtotal)}
										</TableCell>
										<TableCell class="text-center">
											<div class="flex items-center justify-center gap-1">
												<Button
													type="button"
													variant="ghost"
													size="sm"
													class="size-8 px-0!"
													aria-label={`Edit item ${idx + 1}`}
													onclick={() => formState.startEditCartItem(row)}
												>
													<IconFileEdit class="size-4 shrink-0" />
												</Button>
												<Button
													type="button"
													variant="ghost"
													size="sm"
													class="size-8 px-0! text-danger hover:text-danger"
													aria-label={`Hapus item ${idx + 1}`}
													onclick={() => formState.removeItemRow(row.rowKey)}
												>
													<IconTrash2 class="size-4 shrink-0" />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								{/each}
							</TableBody>
						</Table>
					{/if}
				</Card>
			</div>

			<!-- PANE KANAN: Informasi Transaksi, Pembayaran Awal & Summary -->
			<div class="space-y-6 lg:sticky lg:top-20 lg:col-span-5">
				<!-- Card 1: Informasi Supplier & Nota -->
				<Card class="overflow-hidden">
					<div class="flex items-center gap-2 border-b border-border px-5 py-3.5">
						<IconFileText class="size-4 shrink-0 text-primary" />
						<Typography variant="h4" as="h2" class="text-primary!">Informasi Transaksi</Typography>
					</div>

					<div class="space-y-4 p-5">
						<div
							class="flex flex-wrap items-center gap-2"
							role="group"
							aria-label="Sumber supplier"
						>
							<Button
								type="button"
								size="xs"
								class="rounded-full px-3"
								variant={formState.supplierMode === 'REGISTERED' ? 'default' : 'outline'}
								onclick={() => formState.handleSupplierModeChange('REGISTERED')}
							>
								<IconTruck class="size-3.5" />
								Supplier
							</Button>
							<Button
								type="button"
								size="xs"
								class="rounded-full px-3"
								variant={formState.supplierMode === 'FREETEXT' ? 'default' : 'outline'}
								onclick={() => formState.handleSupplierModeChange('FREETEXT')}
							>
								<IconStore class="size-3.5" />
								Non-Supplier
							</Button>
						</div>

						<div class="space-y-1.5">
							{#if formState.supplierMode === 'REGISTERED'}
								<Label for="purchase-supplier" required>Supplier</Label>
								<Combobox
									id="purchase-supplier"
									options={supplierComboboxOptions}
									value={formState.supplierId || undefined}
									invalid={Boolean(formState.headerFieldErrors.supplier)}
									onValueChange={(val) =>
										formState.handleSelectSupplier(typeof val === 'string' ? val : '')}
									labels={{
										placeholder: 'Pilih supplier...',
										searchPlaceholder: 'Cari nama supplier...',
										empty: 'Supplier tidak ditemukan.'
									}}
									clearable
								/>
							{:else}
								<Label for="purchase-supplier-name" required>Nama Supplier</Label>
								<TextField
									id="purchase-supplier-name"
									bind:value={formState.supplierName}
									oninput={() => formState.clearHeaderFieldError('supplier')}
									invalid={Boolean(formState.headerFieldErrors.supplier)}
									placeholder="Contoh: Toko Jaya Abadi"
								/>
							{/if}
							{#if formState.headerFieldErrors.supplier}
								<HelperText invalid class="text-xs">
									{formState.headerFieldErrors.supplier}
								</HelperText>
							{/if}
						</div>

						<div class="grid gap-3 sm:grid-cols-2">
							<div class="space-y-1.5">
								<Label for="purchase-invoice-no" required>No. Faktur</Label>
								<TextField
									id="purchase-invoice-no"
									bind:value={formState.supplierInvoiceNumber}
									oninput={() => formState.clearHeaderFieldError('supplierInvoiceNumber')}
									invalid={Boolean(formState.headerFieldErrors.supplierInvoiceNumber)}
									placeholder="Mis. INV/12/001"
									required
								/>
								{#if formState.headerFieldErrors.supplierInvoiceNumber}
									<HelperText invalid class="text-xs">
										{formState.headerFieldErrors.supplierInvoiceNumber}
									</HelperText>
								{/if}
							</div>

							<div class="space-y-1.5">
								<Label for="purchase-date" required>Tanggal Beli</Label>
								<DatePicker
									id="purchase-date"
									type="single"
									class="w-full"
									locale="id-ID"
									value={purchaseDateValue}
									invalid={Boolean(formState.headerFieldErrors.purchaseDate)}
									onValueChange={(val) => {
										formState.purchaseDate = val ? val.toString() : '';
										formState.clearHeaderFieldError('purchaseDate');
									}}
									labels={{
										placeholder: 'Pilih tanggal...',
										clear: 'Hapus tanggal'
									}}
								/>
								{#if formState.headerFieldErrors.purchaseDate}
									<HelperText invalid class="text-xs">
										{formState.headerFieldErrors.purchaseDate}
									</HelperText>
								{/if}
							</div>
						</div>

						<div class="space-y-1.5">
							<Label for="purchase-notes">Catatan</Label>
							<Textarea
								id="purchase-notes"
								bind:value={formState.notes}
								rows={2}
								placeholder="Catatan pengiriman atau termin..."
							/>
						</div>
					</div>
				</Card>

				<!-- Card 2: Ringkasan Nota & Pembayaran Awal -->
				<Card class="overflow-hidden">
					<div class="flex items-center gap-2 border-b border-border px-5 py-3.5">
						<IconWallet class="size-4 shrink-0 text-primary" />
						<Typography variant="h4" as="h2" class="text-primary!">
							Ringkasan &amp; Pembayaran
						</Typography>
					</div>

					<div class="space-y-3.5 p-5">
						<div class="flex items-center justify-between text-sm">
							<Typography variant="muted" as="span">
								Subtotal ({formState.items.length} item)
							</Typography>
							<span class="font-medium tabular-nums">{formatIdr(formState.subtotalAmount)}</span>
						</div>

						<div class="flex items-center justify-between gap-3 text-sm">
							<Label for="header-discount" class="text-foreground-subtle">Diskon Nota</Label>
							<div class="w-44">
								<NumberField
									id="header-discount"
									bind:value={formState.discountAmountNum}
									thousandSeparator
									placeholder="0"
									classes={{ input: 'text-right tabular-nums' }}
								>
									{#snippet prefix()}
										<span class="text-xs font-medium text-foreground-subtle">Rp</span>
									{/snippet}
								</NumberField>
							</div>
						</div>

						<Separator />

						<div class="flex items-center justify-between">
							<Typography variant="h4" as="span">Grand Total</Typography>
							<Typography variant="h2" as="span" class="font-semibold text-primary! tabular-nums">
								{formatIdr(formState.grandTotal)}
							</Typography>
						</div>

						<Separator />

						<!-- Pembayaran Awal -->
						<div class="space-y-3 pt-1">
							<div class="space-y-1.5">
								<div class="flex items-center justify-between">
									<Label for="initial-pay-amount">Dibayar</Label>
									<button
										type="button"
										class="text-xs font-medium text-primary hover:underline"
										onclick={() => formState.setFullPaymentShortcut()}
									>
										Lunasi
									</button>
								</div>
								<NumberField
									id="initial-pay-amount"
									bind:value={formState.initialPaymentAmountNum}
									thousandSeparator
									placeholder="0 (Hutang Penuh)"
									classes={{ input: 'text-right tabular-nums' }}
								>
									{#snippet prefix()}
										<span class="text-xs font-medium text-foreground-subtle">Rp</span>
									{/snippet}
								</NumberField>
							</div>

							{#if formState.initialPaymentAmount > 0}
								<div class="space-y-1.5">
									<Label for="initial-pay-method">Metode Pembayaran</Label>
									<Combobox
										id="initial-pay-method"
										options={paymentMethodComboboxOptions}
										value={formState.initialPaymentMethod}
										onValueChange={(val) => {
											if (typeof val === 'string') {
												formState.initialPaymentMethod = val as PurchasePaymentMethod;
											}
										}}
										labels={{
											placeholder: 'Pilih metode...',
											searchPlaceholder: 'Cari metode...',
											empty: 'Tidak ditemukan.'
										}}
									/>
								</div>
							{/if}

							<div
								class="flex items-center justify-between gap-3 rounded-lg border p-3.5 transition-colors {formState.previewPaymentStatus ===
								'PAID'
									? 'border-emerald-500/25 bg-emerald-500/5'
									: formState.previewPaymentStatus === 'PARTIAL'
										? 'border-amber-500/25 bg-amber-500/5'
										: 'border-red-500/25 bg-red-500/5'}"
							>
								<div class="space-y-1">
									<PurchasePaymentBadge status={formState.previewPaymentStatus} />
									<Typography variant="small" class="block text-foreground-subtle">
										{formState.previewPaymentStatus === 'PAID'
											? 'Tagihan langsung lunas'
											: formState.previewPaymentStatus === 'PARTIAL'
												? 'Sebagian masuk hutang'
												: 'Hutang penuh ke supplier'}
									</Typography>
								</div>
								<div class="text-right">
									<Typography variant="small" class="block text-foreground-subtle">
										Sisa Hutang
									</Typography>
									<Typography
										variant="h4"
										as="span"
										class="font-semibold text-foreground tabular-nums"
									>
										{formatIdr(formState.initialRemainingAmount)}
									</Typography>
								</div>
							</div>
						</div>

						<div class="flex flex-col gap-2 pt-2">
							<Button
								type="button"
								class="w-full"
								isLoading={formState.isSubmitting}
								onclick={() => formState.requestConfirmSubmit()}
							>
								<IconCheckCircle2 class="size-4" />
								Simpan &amp; Konfirmasi
							</Button>
							<Button
								type="button"
								variant="outline"
								class="w-full"
								isLoading={formState.isSubmitting}
								onclick={() => formState.submitAsDraft()}
							>
								<IconSave class="size-4" />
								Simpan Draft
							</Button>
						</div>
					</div>
				</Card>
			</div>
		</div>
	{/if}
</div>

<PurchaseConfirmDialog
	bind:open={formState.confirmModalOpen}
	purchaseLabel={formState.supplierName || 'Pembelian Baru'}
	totalAmount={formState.grandTotal}
	initialPaymentAmount={formState.initialPaymentAmount}
	isConfirming={formState.isSubmitting}
	onConfirm={() => formState.submitAndConfirm()}
/>
