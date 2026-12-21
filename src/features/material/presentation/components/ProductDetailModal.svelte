<script lang="ts">
	import { createQuery } from '@tanstack/svelte-query';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { Skeleton } from 'dystopia-linear-lib/components/skeleton';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconBarcode from '~icons/lucide/barcode';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconLayers from '~icons/lucide/layers';
	import IconRuler from '~icons/lucide/ruler';
	import IconTag from '~icons/lucide/tag';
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
					<div class="space-y-1.5">
						<Typography variant="h3" as="h3" class="font-bold! text-primary!">
							{product.name}
						</Typography>
						<div class="flex flex-wrap items-center gap-1.5">
							<Badge variant="outline" class="border-primary/25 bg-primary/10 text-primary">
								<IconLayers class="size-3 shrink-0" />
								{product.categoryName}
							</Badge>
							<Badge
								variant="outline"
								class="border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300"
							>
								<IconTag class="size-3 shrink-0" />
								{product.brandName}
							</Badge>
						</div>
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
					<div class="space-y-2.5">
						{#each product.variants as variant (variant.id)}
							<button
								type="button"
								onclick={() => {
									open = false;
									onEditVariant(variant);
								}}
								aria-label="Edit varian {variant.sku}"
								class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-surface-subtle/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
							>
								<div class="min-w-0 space-y-1.5">
									<Typography variant="body" as="p" class="truncate font-semibold text-foreground!">
										{variant.variantName}
									</Typography>
									<div class="flex flex-wrap items-center gap-1.5">
										<Badge variant="outline" class="border-primary/25 bg-primary/10 text-primary">
											<IconBarcode class="size-3 shrink-0" />
											{variant.sku}
										</Badge>
										<Badge
											variant="outline"
											class="border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-300"
										>
											<IconRuler class="size-3 shrink-0" />
											{variant.baseUomName}
										</Badge>
									</div>
								</div>

								<div class="shrink-0 text-right">
									<Typography
										variant="body"
										as="p"
										class="font-semibold text-primary! tabular-nums"
									>
										{currencyFormatter.format(variant.baseSellPrice)}
									</Typography>
									<Typography variant="small" as="p" class="text-foreground-subtle!">
										per {variant.baseUomName}
									</Typography>
								</div>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<Separator />

	<div class="flex justify-end px-surface py-4">
		<Button type="button" variant="outline" onclick={() => (open = false)}>Tutup</Button>
	</div>
</Dialog>
