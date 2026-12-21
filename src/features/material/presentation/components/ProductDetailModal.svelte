<script lang="ts">
	import { createQuery } from '@tanstack/svelte-query';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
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
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconPencil from '~icons/lucide/pencil';
	import { materialKeys } from '../../application/material.usecases';
	import type { MaterialVariant } from '../../domain/material.entity';
	import { materialUseCases } from '../../infrastructure/material.container';

	interface ProductDetailModalProps {
		open: boolean;
		productId: string | null;
		onAddVariant: (productId: string) => void;
		onEditVariant: (variant: MaterialVariant) => void;
	}

	let {
		open = $bindable(false),
		productId,
		onAddVariant,
		onEditVariant
	}: ProductDetailModalProps = $props();

	const currencyFormatter = new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	});

	const detailQuery = createQuery(() => ({
		queryKey: materialKeys.productDetail(productId ?? ''),
		queryFn: async () => {
			if (!productId) throw new Error('ID produk tidak tersedia');
			const result = await materialUseCases.getProduct(productId);
			if (!result.ok) throw result.error;
			return result.data;
		},
		enabled: open && Boolean(productId)
	}));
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
		Detail Produk Induk
	{/snippet}

	<Separator />

	<div class="max-h-[72vh] space-y-4 overflow-y-auto p-surface">
		{#if detailQuery.isPending}
			<div class="space-y-3">
				<Skeleton class="h-16 w-full" />
				<Skeleton class="h-10 w-full" />
				<Skeleton class="h-10 w-full" />
			</div>
		{:else if detailQuery.isError}
			<Alert variant="danger">
				{#snippet icon()}<IconAlertCircle class="size-4" />{/snippet}
				{#snippet title()}Gagal memuat detail produk{/snippet}
				{#snippet description()}
					<Typography variant="small" as="span" class="text-inherit">
						{detailQuery.error?.message ?? 'Terjadi kesalahan saat memuat data.'}
					</Typography>
				{/snippet}
			</Alert>
		{:else if detailQuery.data}
			{@const product = detailQuery.data}
			<div class="rounded-lg border border-border bg-surface-subtle p-4">
				<div class="flex flex-wrap items-start justify-between gap-3">
					<div class="space-y-1">
						<Typography variant="h3" as="h3">{product.name}</Typography>
						<Typography variant="small" as="p" class="text-foreground-muted">
							Kategori: {product.categoryName} · Brand: {product.brandName}
						</Typography>
					</div>

					<Button
						size="sm"
						onclick={() => {
							open = false;
							onAddVariant(product.id);
						}}
					>
						<IconCirclePlus class="size-4" />
						Tambah Varian
					</Button>
				</div>

				{#if product.description}
					<Typography variant="muted" as="p" class="mt-2">{product.description}</Typography>
				{/if}
			</div>

			<div class="space-y-2">
				<Typography variant="h4" as="h4">
					Daftar Varian SKU ({product.variants.length})
				</Typography>

				{#if product.variants.length === 0}
					<div class="rounded-lg border border-border bg-surface-subtle p-6 text-center">
						<Typography variant="small" as="p" class="text-foreground-muted">
							Belum ada varian SKU untuk produk ini.
						</Typography>
					</div>
				{:else}
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>SKU</TableHead>
								<TableHead>Varian</TableHead>
								<TableHead>Satuan</TableHead>
								<TableHead class="text-right">Harga Jual</TableHead>
								<TableHead class="w-16 text-center">Aksi</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each product.variants as variant (variant.id)}
								<TableRow>
									<TableCell class="font-medium text-foreground">{variant.sku}</TableCell>
									<TableCell class="text-foreground-muted">{variant.variantName}</TableCell>
									<TableCell class="text-foreground-muted">{variant.baseUomName}</TableCell>
									<TableCell class="text-right tabular-nums">
										{currencyFormatter.format(variant.baseSellPrice)}
									</TableCell>
									<TableCell class="text-center">
										<Button
											type="button"
											variant="ghost"
											size="sm"
											aria-label="Edit varian {variant.sku}"
											onclick={() => {
												open = false;
												onEditVariant(variant);
											}}
										>
											<IconPencil class="size-3.5" />
										</Button>
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				{/if}
			</div>
		{/if}
	</div>

	<Separator />

	<div class="flex justify-end px-surface py-4">
		<Button type="button" variant="outline" onclick={() => (open = false)}>Tutup</Button>
	</div>
</Dialog>
