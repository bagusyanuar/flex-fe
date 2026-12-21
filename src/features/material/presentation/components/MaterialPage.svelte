<script lang="ts">
	import type { Component } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card } from 'dystopia-linear-lib/components/card';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { EmptyState } from 'dystopia-linear-lib/components/empty-state';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Pagination } from 'dystopia-linear-lib/components/pagination';
	import { Popover } from 'dystopia-linear-lib/components/popover';
	import { Skeleton } from 'dystopia-linear-lib/components/skeleton';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from 'dystopia-linear-lib/components/table';
	import { Tabs, TabsContent, TabsList, TabsTrigger } from 'dystopia-linear-lib/components/tabs';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconCircleX from '~icons/lucide/circle-x';
	import IconLayers from '~icons/lucide/layers';
	import IconPackage from '~icons/lucide/package';
	import IconRuler from '~icons/lucide/ruler';
	import IconSearch from '~icons/lucide/search';
	import IconSlidersHorizontal from '~icons/lucide/sliders-horizontal';
	import type {
		MaterialStatus,
		MaterialVariant,
		ProductSummary
	} from '../../domain/material.entity';
	import { useMaterialPage } from '../hooks/use-material-page.svelte';
	import MaterialDeleteDialog from './MaterialDeleteDialog.svelte';
	import MaterialVariantFormModal from './MaterialVariantFormModal.svelte';
	import MaterialVariantRowActions from './MaterialVariantRowActions.svelte';
	import ProductDetailModal from './ProductDetailModal.svelte';
	import ProductFormModal from './ProductFormModal.svelte';
	import ProductRowActions from './ProductRowActions.svelte';
	import VariantUomsModal from './VariantUomsModal.svelte';

	const STATUS_FILTER_OPTIONS: {
		value: MaterialStatus | 'ALL';
		label: string;
		icon?: Component<{ class?: string }>;
	}[] = [
		{ value: 'ALL', label: 'Semua' },
		{ value: 'ACTIVE', label: 'Aktif', icon: IconCheckCircle2 },
		{ value: 'INACTIVE', label: 'Tidak Aktif', icon: IconCircleX }
	];

	const currencyFormatter = new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	});

	const materialPage = useMaterialPage();

	const variantItems = $derived(materialPage.variantsQuery.data?.items ?? []);
	const variantMeta = $derived(materialPage.variantsQuery.data?.meta);
	const hasVariantFilter = $derived(
		materialPage.variantSearchInput.trim().length > 0 ||
			materialPage.variantStatusFilter !== 'ALL' ||
			materialPage.variantCategoryFilter !== '' ||
			materialPage.variantBrandFilter !== ''
	);

	const activeVariantFilterCount = $derived(
		(materialPage.variantStatusFilter !== 'ALL' ? 1 : 0) +
			(materialPage.variantCategoryFilter !== '' ? 1 : 0) +
			(materialPage.variantBrandFilter !== '' ? 1 : 0)
	);
	let variantFilterPopoverOpen = $state(false);
	let uomsModalOpen = $state(false);
	let selectedVariantForUoms = $state<MaterialVariant | null>(null);

	const productItems = $derived(materialPage.productsQuery.data?.items ?? []);
	const productMeta = $derived(materialPage.productsQuery.data?.meta);
	const activeProductFilterCount = $derived(
		(materialPage.productStatusFilter !== 'ALL' ? 1 : 0) +
			(materialPage.productCategoryFilter !== '' ? 1 : 0) +
			(materialPage.productBrandFilter !== '' ? 1 : 0)
	);
	const hasProductFilter = $derived(
		materialPage.productSearchInput.trim().length > 0 || activeProductFilterCount > 0
	);
	let productFilterPopoverOpen = $state(false);

	const categoryFilterOptions: ComboboxOption<string>[] = $derived([
		{ value: '', label: 'Semua Kategori' },
		...(materialPage.categoryLookupQuery.data ?? []).map((c) => ({
			value: c.id,
			label: c.name
		}))
	]);

	const brandFilterOptions: ComboboxOption<string>[] = $derived([
		{ value: '', label: 'Semua Brand' },
		...(materialPage.brandLookupQuery.data ?? []).map((b) => ({
			value: b.id,
			label: b.name
		}))
	]);

	let variantsTabRef = $state<HTMLButtonElement | null>(null);
	let productsTabRef = $state<HTMLButtonElement | null>(null);
	let indicatorStyle = $state({ left: 0, width: 0, ready: false });

	const tabSlideDirection = $derived(materialPage.activeTab === 'products' ? 1 : -1);

	$effect(() => {
		const activeEl = materialPage.activeTab === 'variants' ? variantsTabRef : productsTabRef;
		void variantMeta?.totalData;
		void productMeta?.totalData;

		if (!activeEl) return;
		const updateIndicator = () => {
			indicatorStyle = {
				left: activeEl.offsetLeft,
				width: activeEl.offsetWidth,
				ready: true
			};
		};
		updateIndicator();

		if (typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(updateIndicator);
		observer.observe(activeEl);
		return () => observer.disconnect();
	});
</script>

<div class="flex w-full flex-col gap-6">
	<header class="flex items-start gap-3.5">
		<div
			class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground shadow-2xs"
		>
			<IconLayers class="size-5" />
		</div>
		<div class="space-y-1">
			<Typography variant="h2" as="h1">Katalog Material</Typography>
			<Typography variant="muted" as="p">
				Kelola produk induk dan varian SKU bahan digital printing, spesifikasi teknis, serta
				konversi satuan.
			</Typography>
		</div>
	</header>

	<Tabs bind:value={materialPage.activeTab} variant="underline">
		<TabsList class="relative">
			<TabsTrigger
				bind:ref={variantsTabRef}
				value="variants"
				class="data-[state=active]:border-transparent!"
			>
				Item Material ({variantMeta?.totalData ?? 0})
			</TabsTrigger>
			<TabsTrigger
				bind:ref={productsTabRef}
				value="products"
				class="data-[state=active]:border-transparent!"
			>
				Grup Produk ({productMeta?.totalData ?? 0})
			</TabsTrigger>
			{#if indicatorStyle.ready}
				<span
					aria-hidden="true"
					class="pointer-events-none absolute bottom-0 h-0.5 bg-primary transition-[left,width] duration-200 ease-out"
					style="left: {indicatorStyle.left}px; width: {indicatorStyle.width}px;"
				></span>
			{/if}
		</TabsList>

		<!-- TAB 1: VARIAN SKU (DEFAULT) -->
		<TabsContent value="variants" class="mt-4">
			<div
				in:fly={{ x: tabSlideDirection * 12, duration: 180, easing: cubicOut }}
				class="flex flex-col gap-3"
			>
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="w-full sm:max-w-xs">
						<TextField
							bind:value={materialPage.variantSearchInput}
							placeholder="Cari SKU, nama produk, atau varian..."
							aria-label="Cari varian SKU"
						>
							{#snippet prefix()}
								<IconSearch class="size-4 text-foreground-subtle" />
							{/snippet}
						</TextField>
					</div>

					<div class="flex items-center justify-end gap-2">
						<Popover
							bind:open={variantFilterPopoverOpen}
							placement="bottom-end"
							classes={{
								trigger: `relative size-10! min-w-0! justify-center! rounded-md! border! px-0! shadow-2xs! ${
									activeVariantFilterCount > 0
										? 'border-primary/40! bg-primary/5! text-primary! hover:bg-primary/10!'
										: 'border-border! bg-surface! text-foreground-muted! hover:bg-surface-hover! hover:text-foreground!'
								}`,
								content: 'w-72! p-3!'
							}}
						>
							{#snippet trigger()}
								<IconSlidersHorizontal class="size-4" />
								<span class="sr-only">Filter item material</span>
								{#if activeVariantFilterCount > 0}
									<span
										class="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
									>
										{activeVariantFilterCount}
									</span>
								{/if}
							{/snippet}

							<div class="space-y-2.5">
								<div class="flex items-center justify-between border-b border-border pb-2">
									<Typography variant="small" as="span" class="font-semibold text-foreground">
										Filter Item Material
									</Typography>
									{#if activeVariantFilterCount > 0}
										<button
											type="button"
											onclick={() => {
												materialPage.variantStatusFilter = 'ALL';
												materialPage.variantCategoryFilter = '';
												materialPage.variantBrandFilter = '';
											}}
											class="cursor-pointer text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
										>
											Reset
										</button>
									{/if}
								</div>

								<div class="space-y-1">
									<Label class="text-xs">Status</Label>
									<div
										class="flex flex-wrap items-center gap-1"
										role="group"
										aria-label="Filter status varian"
									>
										{#each STATUS_FILTER_OPTIONS as option (option.value)}
											{@const isSelected = materialPage.variantStatusFilter === option.value}
											<button
												type="button"
												aria-pressed={isSelected}
												onclick={() => {
													materialPage.variantStatusFilter = option.value;
												}}
												class={`inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full border px-2 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
													isSelected
														? 'border-primary bg-primary text-primary-foreground'
														: 'border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground'
												}`}
											>
												{#if option.icon}
													<option.icon class="size-3 shrink-0" />
												{/if}
												<span>{option.label}</span>
											</button>
										{/each}
									</div>
								</div>

								<div class="space-y-1">
									<Label for="variant-filter-category" class="text-xs">Kategori</Label>
									<Combobox
										id="variant-filter-category"
										size="sm"
										options={categoryFilterOptions}
										bind:value={materialPage.variantCategoryFilter}
										placeholder="Semua Kategori"
									/>
								</div>

								<div class="space-y-1">
									<Label for="variant-filter-brand" class="text-xs">Brand</Label>
									<Combobox
										id="variant-filter-brand"
										size="sm"
										options={brandFilterOptions}
										bind:value={materialPage.variantBrandFilter}
										placeholder="Semua Brand"
									/>
								</div>
							</div>
						</Popover>

						<Button onclick={() => materialPage.openCreateVariantModal()}>
							<IconCirclePlus class="size-4" />
							Tambah Varian
						</Button>
					</div>
				</div>

				{#if materialPage.variantsQuery.isPending}
					<Card class="border border-border bg-surface p-6 shadow-xs">
						<div class="space-y-3">
							{#each [1, 2, 3, 4, 5] as row (row)}
								<Skeleton class="h-10 w-full" />
							{/each}
						</div>
					</Card>
				{:else if materialPage.variantsQuery.isError}
					<Card class="border border-border bg-surface p-6 shadow-xs">
						<Alert variant="danger">
							{#snippet icon()}
								<IconAlertCircle class="size-4" />
							{/snippet}
							{#snippet title()}Gagal memuat daftar varian SKU{/snippet}
							{#snippet description()}
								<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
									<Typography variant="small" as="span" class="text-inherit">
										{materialPage.variantsQuery.error?.message ??
											'Terjadi kesalahan saat memuat data.'}
									</Typography>
									<Button
										variant="outline"
										size="sm"
										onclick={() => materialPage.variantsQuery.refetch()}
									>
										Coba Lagi
									</Button>
								</div>
							{/snippet}
						</Alert>
					</Card>
				{:else if variantItems.length === 0}
					<Card class="border border-border bg-surface py-12 shadow-xs">
						<EmptyState>
							{#snippet icon()}
								<div
									class="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground-subtle"
								>
									<IconLayers class="size-6" />
								</div>
							{/snippet}
							{#snippet title()}
								<Typography variant="h4" as="span">
									{hasVariantFilter ? 'Varian SKU tidak ditemukan' : 'Belum ada varian SKU'}
								</Typography>
							{/snippet}
							{#snippet description()}
								<Typography variant="muted" as="span" class="max-w-sm text-center">
									{hasVariantFilter
										? 'Coba ubah kata kunci pencarian atau filter yang dipilih.'
										: 'Tambahkan produk induk atau varian SKU pertama untuk memulai katalog material.'}
								</Typography>
							{/snippet}
							{#if hasVariantFilter}
								<Button
									variant="outline"
									size="sm"
									onclick={() => materialPage.resetVariantFilters()}
								>
									Reset Filter
								</Button>
							{:else}
								<Button size="sm" onclick={() => materialPage.openCreateVariantModal()}>
									<IconCirclePlus class="size-4" />
									Tambah Varian
								</Button>
							{/if}
						</EmptyState>
					</Card>
				{:else}
					<Table class="shadow-xs" aria-busy={materialPage.variantsQuery.isFetching}>
						<TableHeader>
							<TableRow>
								<TableHead class="w-36">SKU</TableHead>
								<TableHead>Produk &amp; Varian</TableHead>
								<TableHead class="hidden lg:table-cell">Kategori / Brand</TableHead>
								<TableHead class="w-24">Satuan</TableHead>
								<TableHead class="w-36 text-right">Harga Jual</TableHead>
								<TableHead class="hidden w-24 text-center md:table-cell">
									<span class="block w-full text-center">Stok Min</span>
								</TableHead>
								<TableHead class="w-36 text-center">
									<span class="block w-full text-center">Status</span>
								</TableHead>
								<TableHead class="w-12">
									<span class="sr-only">Aksi</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each variantItems as item (item.id)}
								<TableRow>
									<TableCell class="font-medium text-foreground">{item.sku}</TableCell>
									<TableCell>
										<div class="flex flex-col">
											<span class="font-medium text-foreground">{item.productName}</span>
											<span class="text-xs text-foreground-muted">{item.variantName}</span>
										</div>
									</TableCell>
									<TableCell class="hidden text-foreground-muted lg:table-cell">
										<div class="flex flex-col">
											<span>{item.categoryName}</span>
											<span class="text-xs text-foreground-subtle">{item.brandName}</span>
										</div>
									</TableCell>
									<TableCell>
										<button
											type="button"
											onclick={() => {
												selectedVariantForUoms = item;
												uomsModalOpen = true;
											}}
											aria-label="Lihat daftar satuan untuk {item.variantName}"
											title="Lihat daftar satuan tersedia"
											class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
										>
											<IconRuler class="size-3 shrink-0" />
											<span>{item.baseUomName}</span>
											{#if item.conversions.length > 0}
												<span class="text-[11px] font-semibold text-primary">
													+{item.conversions.length}
												</span>
											{/if}
										</button>
									</TableCell>
									<TableCell class="text-right font-medium text-foreground tabular-nums">
										{currencyFormatter.format(item.baseSellPrice)}
									</TableCell>
									<TableCell
										class="hidden text-center text-foreground-muted tabular-nums md:table-cell"
									>
										{item.minStock}
									</TableCell>
									<TableCell class="text-center">
										<span
											class={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
												item.status === 'ACTIVE'
													? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-300'
													: 'border-red-500/35 bg-red-500/10 text-red-700 dark:border-red-400/35 dark:bg-red-400/10 dark:text-red-300'
											}`}
										>
											{#if item.status === 'ACTIVE'}
												<IconCheckCircle2 class="size-3 shrink-0" />
												<span>Aktif</span>
											{:else}
												<IconCircleX class="size-3 shrink-0" />
												<span>Tidak Aktif</span>
											{/if}
										</span>
									</TableCell>
									<TableCell class="text-center">
										<div class="flex justify-center">
											<MaterialVariantRowActions
												variant={item}
												isTogglingStatus={materialPage.toggleVariantStatusMutation.isPending}
												onEdit={(target: MaterialVariant) =>
													materialPage.openEditVariantModal(target)}
												onToggleStatus={(target: MaterialVariant) =>
													materialPage.toggleVariantStatusMutation.mutate(target)}
												onDelete={(target: MaterialVariant) =>
													materialPage.openDeleteVariantDialog(target)}
											/>
										</div>
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				{/if}

				{#if variantMeta && variantMeta.totalData > 0}
					<div class="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
						<Typography variant="small" as="p" class="text-foreground-subtle">
							Menampilkan {variantItems.length} dari {variantMeta.totalData} varian SKU
						</Typography>

						<div class="flex justify-end">
							<Pagination
								currentPage={variantMeta.page}
								totalPages={Math.max(1, variantMeta.totalPages)}
								size="sm"
								onPageChange={(nextPage) => {
									materialPage.variantPage = nextPage;
								}}
							/>
						</div>
					</div>
				{/if}
			</div>
		</TabsContent>

		<!-- TAB 2: GRUP PRODUK -->
		<TabsContent value="products" class="mt-4">
			<div
				in:fly={{ x: tabSlideDirection * 12, duration: 180, easing: cubicOut }}
				class="flex flex-col gap-3"
			>
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="w-full sm:max-w-xs">
						<TextField
							bind:value={materialPage.productSearchInput}
							placeholder="Cari nama produk..."
							aria-label="Cari grup produk"
						>
							{#snippet prefix()}
								<IconSearch class="size-4 text-foreground-subtle" />
							{/snippet}
						</TextField>
					</div>

					<div class="flex items-center justify-end gap-2">
						<Popover
							bind:open={productFilterPopoverOpen}
							placement="bottom-end"
							classes={{
								trigger: `relative size-10! min-w-0! justify-center! rounded-md! border! px-0! shadow-2xs! ${
									activeProductFilterCount > 0
										? 'border-primary/40! bg-primary/5! text-primary! hover:bg-primary/10!'
										: 'border-border! bg-surface! text-foreground-muted! hover:bg-surface-hover! hover:text-foreground!'
								}`,
								content: 'w-72! p-3!'
							}}
						>
							{#snippet trigger()}
								<IconSlidersHorizontal class="size-4" />
								<span class="sr-only">Filter grup produk</span>
								{#if activeProductFilterCount > 0}
									<span
										class="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
									>
										{activeProductFilterCount}
									</span>
								{/if}
							{/snippet}

							<div class="space-y-2.5">
								<div class="flex items-center justify-between border-b border-border pb-2">
									<Typography variant="small" as="span" class="font-semibold text-foreground">
										Filter Grup Produk
									</Typography>
									{#if activeProductFilterCount > 0}
										<button
											type="button"
											onclick={() => {
												materialPage.productStatusFilter = 'ALL';
												materialPage.productCategoryFilter = '';
												materialPage.productBrandFilter = '';
											}}
											class="cursor-pointer text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
										>
											Reset
										</button>
									{/if}
								</div>

								<div class="space-y-1">
									<Label class="text-xs">Status</Label>
									<div
										class="flex flex-wrap items-center gap-1"
										role="group"
										aria-label="Filter status produk"
									>
										{#each STATUS_FILTER_OPTIONS as option (option.value)}
											{@const isSelected = materialPage.productStatusFilter === option.value}
											<button
												type="button"
												aria-pressed={isSelected}
												onclick={() => {
													materialPage.productStatusFilter = option.value;
												}}
												class={`inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full border px-2 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
													isSelected
														? 'border-primary bg-primary text-primary-foreground'
														: 'border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground'
												}`}
											>
												{#if option.icon}
													<option.icon class="size-3 shrink-0" />
												{/if}
												<span>{option.label}</span>
											</button>
										{/each}
									</div>
								</div>

								<div class="space-y-1">
									<Label for="product-filter-category" class="text-xs">Kategori</Label>
									<Combobox
										id="product-filter-category"
										size="sm"
										options={categoryFilterOptions}
										bind:value={materialPage.productCategoryFilter}
										placeholder="Semua Kategori"
									/>
								</div>

								<div class="space-y-1">
									<Label for="product-filter-brand" class="text-xs">Brand</Label>
									<Combobox
										id="product-filter-brand"
										size="sm"
										options={brandFilterOptions}
										bind:value={materialPage.productBrandFilter}
										placeholder="Semua Brand"
									/>
								</div>
							</div>
						</Popover>

						<Button onclick={() => materialPage.openCreateProductModal()}>
							<IconCirclePlus class="size-4" />
							Tambah Produk
						</Button>
					</div>
				</div>

				{#if materialPage.productsQuery.isPending}
					<Card class="border border-border bg-surface p-6 shadow-xs">
						<div class="space-y-3">
							{#each [1, 2, 3, 4] as row (row)}
								<Skeleton class="h-10 w-full" />
							{/each}
						</div>
					</Card>
				{:else if materialPage.productsQuery.isError}
					<Card class="border border-border bg-surface p-6 shadow-xs">
						<Alert variant="danger">
							{#snippet icon()}
								<IconAlertCircle class="size-4" />
							{/snippet}
							{#snippet title()}Gagal memuat daftar produk induk{/snippet}
							{#snippet description()}
								<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
									<Typography variant="small" as="span" class="text-inherit">
										{materialPage.productsQuery.error?.message ??
											'Terjadi kesalahan saat memuat data.'}
									</Typography>
									<Button
										variant="outline"
										size="sm"
										onclick={() => materialPage.productsQuery.refetch()}
									>
										Coba Lagi
									</Button>
								</div>
							{/snippet}
						</Alert>
					</Card>
				{:else if productItems.length === 0}
					<Card class="border border-border bg-surface py-12 shadow-xs">
						<EmptyState>
							{#snippet icon()}
								<div
									class="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground-subtle"
								>
									<IconPackage class="size-6" />
								</div>
							{/snippet}
							{#snippet title()}
								<Typography variant="h4" as="span">
									{hasProductFilter ? 'Produk induk tidak ditemukan' : 'Belum ada produk induk'}
								</Typography>
							{/snippet}
							{#snippet description()}
								<Typography variant="muted" as="span" class="max-w-sm text-center">
									{hasProductFilter
										? 'Coba ubah kata kunci pencarian atau filter yang dipilih.'
										: 'Buat produk induk pertama untuk mengelompokkan varian ukuran atau warna bahan.'}
								</Typography>
							{/snippet}
							{#if hasProductFilter}
								<Button
									variant="outline"
									size="sm"
									onclick={() => materialPage.resetProductFilters()}
								>
									Reset Filter
								</Button>
							{:else}
								<Button size="sm" onclick={() => materialPage.openCreateProductModal()}>
									<IconCirclePlus class="size-4" />
									Tambah Produk
								</Button>
							{/if}
						</EmptyState>
					</Card>
				{:else}
					<Table class="shadow-xs" aria-busy={materialPage.productsQuery.isFetching}>
						<TableHeader>
							<TableRow>
								<TableHead>Produk</TableHead>
								<TableHead class="w-28 text-center">Item</TableHead>
								<TableHead class="w-36 text-center">
									<span class="block w-full text-center">Status</span>
								</TableHead>
								<TableHead class="w-12">
									<span class="sr-only">Aksi</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each productItems as item (item.id)}
								<TableRow>
									<TableCell>
										<div class="flex flex-col">
											<button
												type="button"
												onclick={() => materialPage.openProductDetailModal(item.id)}
												class="w-fit cursor-pointer text-left font-medium text-foreground hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
											>
												{item.name}
											</button>
											<span class="text-xs text-foreground-muted">
												{item.categoryName} · {item.brandName}
											</span>
										</div>
									</TableCell>
									<TableCell class="text-center">
										<button
											type="button"
											onclick={() => materialPage.openProductDetailModal(item.id)}
											aria-label="Lihat {item.variantCount} item pada {item.name}"
											title="Lihat daftar item"
											class="inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-surface-subtle px-1.5 text-xs font-semibold text-foreground tabular-nums transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
										>
											{item.variantCount}
										</button>
									</TableCell>
									<TableCell class="text-center">
										<span
											class={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
												item.status === 'ACTIVE'
													? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-300'
													: 'border-red-500/35 bg-red-500/10 text-red-700 dark:border-red-400/35 dark:bg-red-400/10 dark:text-red-300'
											}`}
										>
											{#if item.status === 'ACTIVE'}
												<IconCheckCircle2 class="size-3 shrink-0" />
												<span>Aktif</span>
											{:else}
												<IconCircleX class="size-3 shrink-0" />
												<span>Tidak Aktif</span>
											{/if}
										</span>
									</TableCell>
									<TableCell class="text-center">
										<div class="flex justify-center">
											<ProductRowActions
												product={item}
												isTogglingStatus={materialPage.toggleProductStatusMutation.isPending}
												onViewDetail={(target: ProductSummary) =>
													materialPage.openProductDetailModal(target.id)}
												onEdit={(target: ProductSummary) =>
													materialPage.openEditProductModal(target)}
												onToggleStatus={(target: ProductSummary) =>
													materialPage.toggleProductStatusMutation.mutate(target)}
												onDelete={(target: ProductSummary) =>
													materialPage.openDeleteProductDialog(target)}
											/>
										</div>
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				{/if}

				{#if productMeta && productMeta.totalData > 0}
					<div class="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
						<Typography variant="small" as="p" class="text-foreground-subtle">
							Menampilkan {productItems.length} dari {productMeta.totalData} produk induk
						</Typography>

						<div class="flex justify-end">
							<Pagination
								currentPage={productMeta.page}
								totalPages={Math.max(1, productMeta.totalPages)}
								size="sm"
								onPageChange={(nextPage) => {
									materialPage.productPage = nextPage;
								}}
							/>
						</div>
					</div>
				{/if}
			</div>
		</TabsContent>
	</Tabs>
</div>

<MaterialVariantFormModal
	bind:open={materialPage.variantModalOpen}
	variant={materialPage.editingVariant}
	presetProductId={materialPage.presetProductIdForVariant}
/>

<ProductFormModal bind:open={materialPage.productFormOpen} product={materialPage.editingProduct} />

<ProductDetailModal
	bind:open={materialPage.productDetailOpen}
	productId={materialPage.detailProductId}
	onAddVariant={(productId: string) => materialPage.openCreateVariantModal(productId)}
	onEditVariant={(variant: MaterialVariant) => materialPage.openEditVariantModal(variant)}
/>

<VariantUomsModal
	bind:open={uomsModalOpen}
	variant={selectedVariantForUoms}
	onEditVariant={(variant: MaterialVariant) => materialPage.openEditVariantModal(variant)}
/>

<MaterialDeleteDialog
	bind:open={materialPage.deleteOpen}
	target={materialPage.deleteTarget}
	isDeleting={materialPage.deleteMutation.isPending}
	onConfirm={() => materialPage.confirmDelete()}
/>
