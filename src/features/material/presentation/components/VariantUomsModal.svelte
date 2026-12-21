<script lang="ts">
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconArrowLeftRight from '~icons/lucide/arrow-left-right';
	import IconBarcode from '~icons/lucide/barcode';
	import IconPencil from '~icons/lucide/pencil';
	import IconRuler from '~icons/lucide/ruler';
	import type { MaterialConversion, MaterialVariant } from '../../domain/material.entity';

	interface VariantUomsModalProps {
		open: boolean;
		variant: MaterialVariant | null;
		onEditVariant?: (variant: MaterialVariant) => void;
	}

	let { open = $bindable(false), variant, onEditVariant }: VariantUomsModalProps = $props();

	const currencyFormatter = new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	});

	function getEffectivePrice(conv: MaterialConversion, baseSellPrice: number): number {
		return conv.sellPrice !== null ? conv.sellPrice : baseSellPrice * conv.conversionFactor;
	}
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
	{#snippet title()}
		Daftar Satuan Tersedia
	{/snippet}

	<Separator />

	{#if variant}
		<div class="max-h-[70vh] space-y-4 overflow-y-auto p-surface">
			<!-- Variant Context Card -->
			<div class="rounded-lg border border-border bg-surface-subtle p-3.5">
				<div class="min-w-0 space-y-1.5">
					<Typography variant="h4" as="h3" class="truncate font-bold! text-primary!">
						{variant.productName} · {variant.variantName}
					</Typography>
					<div class="flex flex-wrap items-center gap-1.5">
						<Badge variant="outline" class="border-primary/25 bg-primary/10 text-primary">
							<IconBarcode class="size-3 shrink-0" />
							{variant.sku}
						</Badge>
					</div>
				</div>
			</div>

			<!-- UoM List -->
			<div class="space-y-2.5">
				<!-- Base UoM Card -->
				<div
					class="flex items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50/60 p-3.5 dark:border-orange-500/25 dark:bg-orange-500/10"
				>
					<div class="min-w-0 space-y-1">
						<div class="flex flex-wrap items-center gap-2">
							<Typography variant="body" as="p" class="font-semibold text-foreground!">
								{variant.baseUomName}
							</Typography>
							<Badge
								variant="outline"
								class="border-orange-200 bg-orange-100/80 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-300"
							>
								<IconRuler class="size-3 shrink-0" />
								Satuan Dasar
							</Badge>
						</div>
						<Typography variant="small" as="p" class="text-foreground-muted!">
							Patokan utama pencatatan stok gudang
						</Typography>
					</div>

					<div class="shrink-0 text-right">
						<Typography variant="body" as="p" class="font-semibold text-primary! tabular-nums">
							{currencyFormatter.format(variant.baseSellPrice)}
						</Typography>
						<Typography variant="small" as="p" class="text-foreground-subtle!">
							per {variant.baseUomName}
						</Typography>
					</div>
				</div>

				<!-- Conversion UoMs -->
				{#each variant.conversions as conv (conv.id)}
					<div
						class="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3.5"
					>
						<div class="min-w-0 space-y-1">
							<div class="flex flex-wrap items-center gap-2">
								<Typography variant="body" as="p" class="font-semibold text-foreground!">
									{conv.uomName}
								</Typography>
								<Badge
									variant="outline"
									class="border-border bg-surface-subtle text-foreground-muted"
								>
									<IconArrowLeftRight class="size-3 shrink-0" />
									1 {conv.uomName} = {conv.conversionFactor}
									{variant.baseUomName}
								</Badge>
							</div>
							<Typography variant="small" as="p" class="text-foreground-subtle!">
								{conv.sellPrice !== null
									? 'Harga jual khusus kemasan'
									: 'Harga jual hitung otomatis'}
							</Typography>
						</div>

						<div class="shrink-0 text-right">
							<Typography variant="body" as="p" class="font-semibold text-primary! tabular-nums">
								{currencyFormatter.format(getEffectivePrice(conv, variant.baseSellPrice))}
							</Typography>
							<Typography variant="small" as="p" class="text-foreground-subtle!">
								per {conv.uomName}
							</Typography>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<Separator />

		<div class="flex items-center justify-end gap-cozy px-surface py-4">
			{#if onEditVariant}
				<Button
					type="button"
					variant="outline"
					onclick={() => {
						open = false;
						onEditVariant(variant);
					}}
				>
					<IconPencil class="size-4" />
					Edit Item
				</Button>
			{/if}
			<Button type="button" variant="outline" onclick={() => (open = false)}>Tutup</Button>
		</div>
	{/if}
</Dialog>
