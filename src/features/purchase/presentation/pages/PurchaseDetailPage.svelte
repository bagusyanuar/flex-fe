<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card } from 'dystopia-linear-lib/components/card';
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
	import IconChevronLeft from '~icons/lucide/chevron-left';
	import IconBan from '~icons/lucide/ban';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconFileEdit from '~icons/lucide/file-edit';
	import IconTrash2 from '~icons/lucide/trash-2';
	import IconWallet from '~icons/lucide/wallet';
	import type { RecordPaymentInput } from '../../domain/purchase.entity';
	import PurchaseConfirmDialog from '../components/PurchaseConfirmDialog.svelte';
	import PurchaseDeleteDialog from '../components/PurchaseDeleteDialog.svelte';
	import PurchasePaymentBadge from '../components/PurchasePaymentBadge.svelte';
	import PurchasePaymentModal from '../components/PurchasePaymentModal.svelte';
	import PurchaseStatusBadge from '../components/PurchaseStatusBadge.svelte';
	import PurchaseVoidDialog from '../components/PurchaseVoidDialog.svelte';
	import { usePurchaseDetail } from '../hooks/use-purchase-detail.svelte';
	import {
		formatDateId,
		formatDateTimeId,
		formatIdr,
		PURCHASE_PAYMENT_METHOD_LABELS
	} from '../utils/purchase-format';

	interface Props {
		purchaseId: string;
	}

	let { purchaseId }: Props = $props();

	const detail = usePurchaseDetail(() => purchaseId);
	const purchase = $derived(detail.query.data);
</script>

<div class="flex w-full flex-col gap-6">
	{#if detail.query.isError}
		<Alert variant="danger">
			{#snippet icon()}
				<IconAlertCircle class="size-4" />
			{/snippet}
			{#snippet title()}
				Gagal memuat detail pembelian
			{/snippet}
			{#snippet description()}
				{detail.query.error instanceof Error
					? detail.query.error.message
					: 'Transaksi pembelian tidak ditemukan.'}
			{/snippet}
		</Alert>
	{:else if detail.query.isPending || !purchase}
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="space-y-4 lg:col-span-8">
				<Skeleton class="h-36 w-full" />
				<Skeleton class="h-64 w-full" />
			</div>
			<div class="space-y-4 lg:col-span-4">
				<Skeleton class="h-72 w-full" />
			</div>
		</div>
	{:else}
		<!-- Header Transaksi -->
		<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="flex items-start gap-3.5">
				<Button
					variant="outline"
					size="md"
					class="size-10 shrink-0 px-0!"
					aria-label="Kembali ke Daftar Pembelian"
					onclick={() => goto(resolve('/(app)/purchasing'))}
				>
					<IconChevronLeft class="size-5 shrink-0" />
				</Button>
				<div class="space-y-1.5">
					<div class="flex flex-wrap items-center gap-2.5">
						<Typography variant="h2" as="h1">{purchase.purchaseNumber}</Typography>
						<PurchaseStatusBadge status={purchase.status} />
						{#if purchase.status === 'CONFIRMED'}
							<PurchasePaymentBadge status={purchase.paymentStatus} />
						{/if}
					</div>
					<Typography variant="muted" as="p">
						Dibuat oleh {purchase.createdByName} pada {formatDateTimeId(purchase.createdAt)}
					</Typography>
				</div>
			</div>

			<div class="flex flex-wrap items-center gap-2">
				{#if purchase.status === 'DRAFT'}
					<Button
						variant="outline"
						onclick={() => goto(resolve('/(app)/purchasing/[id]/edit', { id: purchase.id }))}
					>
						<IconFileEdit class="size-4" />
						Edit Draft
					</Button>
					<Button
						variant="outline"
						class="text-danger hover:text-danger"
						onclick={() => (detail.deleteDialogOpen = true)}
					>
						<IconTrash2 class="size-4" />
						Hapus
					</Button>
					<Button onclick={() => (detail.confirmDialogOpen = true)}>
						<IconCheckCircle2 class="size-4" />
						Konfirmasi Pembelian
					</Button>
				{:else if purchase.status === 'CONFIRMED'}
					{#if purchase.remainingAmount > 0}
						<Button onclick={() => (detail.paymentModalOpen = true)}>
							<IconWallet class="size-4" />
							Catat Pembayaran
						</Button>
					{/if}
					{#if purchase.paidAmount === 0}
						<Button
							variant="outline"
							class="text-danger hover:text-danger"
							onclick={() => (detail.voidDialogOpen = true)}
						>
							<IconBan class="size-4" />
							Batalkan (Void)
						</Button>
					{/if}
				{/if}
			</div>
		</header>

		{#if purchase.status === 'CANCELLED' && purchase.cancellationReason}
			<Alert variant="danger">
				{#snippet icon()}
					<IconBan class="size-4" />
				{/snippet}
				{#snippet title()}
					Transaksi Dibatalkan (Void) pada {formatDateTimeId(purchase.cancelledAt)}
				{/snippet}
				{#snippet description()}
					Alasan: {purchase.cancellationReason}
				{/snippet}
			</Alert>
		{/if}

		<!-- 2-Column Layout -->
		<div class="grid gap-6 lg:grid-cols-12">
			<!-- Kolom Kiri: Info Supplier & Rincian Item -->
			<div class="space-y-6 lg:col-span-8">
				<Card class="p-5">
					<Typography variant="h3" as="h2" class="mb-4">Informasi Supplier &amp; Nota</Typography>
					<div class="grid gap-4 sm:grid-cols-2">
						<div>
							<Typography variant="small" class="text-foreground-subtle">Supplier</Typography>
							<Typography variant="body" class="mt-0.5 font-medium text-foreground">
								{purchase.supplierName}
							</Typography>
						</div>
						<div>
							<Typography variant="small" class="text-foreground-subtle">
								No. Faktur / Nota Supplier
							</Typography>
							<Typography variant="body" class="mt-0.5 font-medium text-foreground">
								{purchase.supplierInvoiceNumber ?? '—'}
							</Typography>
						</div>
						<div>
							<Typography variant="small" class="text-foreground-subtle">
								Tanggal Pembelian
							</Typography>
							<Typography variant="body" class="mt-0.5 text-foreground">
								{formatDateId(purchase.purchaseDate)}
							</Typography>
						</div>
						<div>
							<Typography variant="small" class="text-foreground-subtle">Jatuh Tempo</Typography>
							<Typography variant="body" class="mt-0.5 text-foreground">
								{formatDateId(purchase.dueDate)}
							</Typography>
						</div>
						{#if purchase.notes}
							<div class="sm:col-span-2">
								<Typography variant="small" class="text-foreground-subtle">Catatan</Typography>
								<Typography variant="body" class="mt-0.5 text-foreground">
									{purchase.notes}
								</Typography>
							</div>
						{/if}
					</div>
				</Card>

				<Card class="overflow-hidden">
					<div class="border-b border-border px-5 py-4">
						<Typography variant="h3" as="h2">
							Rincian Item Bahan ({purchase.items.length})
						</Typography>
					</div>
					<Table class="rounded-none! border-0!">
						<TableHeader>
							<TableRow>
								<TableHead>Material / SKU</TableHead>
								<TableHead class="text-right">Qty Beli</TableHead>
								<TableHead class="text-right">Harga Satuan</TableHead>
								<TableHead class="text-right">Diskon</TableHead>
								<TableHead class="text-right">Subtotal</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each purchase.items as item (item.id)}
								<TableRow>
									<TableCell>
										<div class="font-medium text-foreground">{item.materialName}</div>
										<Typography variant="small" class="text-foreground-subtle">
											SKU: {item.materialSku}
											{#if item.notes}
												· {item.notes}
											{/if}
										</Typography>
									</TableCell>
									<TableCell class="text-right tabular-nums">
										<div class="font-medium">
											{item.qty}
											{item.uomName}
										</div>
										{#if item.conversionFactor > 1}
											<Typography variant="small" class="text-foreground-subtle">
												(+{item.qty * item.conversionFactor}
												{item.baseUomName})
											</Typography>
										{/if}
									</TableCell>
									<TableCell class="text-right tabular-nums">
										{formatIdr(item.unitPrice)}
									</TableCell>
									<TableCell class="text-right tabular-nums">
										{item.discountAmount > 0 ? formatIdr(item.discountAmount) : '—'}
									</TableCell>
									<TableCell class="text-right font-medium tabular-nums">
										{formatIdr(item.subtotal)}
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				</Card>
			</div>

			<!-- Kolom Kanan: Ringkasan Tagihan & Riwayat Pembayaran -->
			<div class="space-y-6 lg:col-span-4">
				<Card class="p-5">
					<Typography variant="h3" as="h2" class="mb-4">Ringkasan Tagihan</Typography>
					<div class="space-y-2.5 text-sm">
						<div class="flex items-center justify-between">
							<Typography variant="muted" as="span">Subtotal Item</Typography>
							<span class="tabular-nums">{formatIdr(purchase.subtotalAmount)}</span>
						</div>
						<div class="flex items-center justify-between">
							<Typography variant="muted" as="span">Diskon Nota</Typography>
							<span class="tabular-nums">
								{purchase.discountAmount > 0 ? `-${formatIdr(purchase.discountAmount)}` : 'Rp 0'}
							</span>
						</div>
						<Separator />
						<div class="flex items-center justify-between font-semibold text-foreground">
							<span>Total Nota</span>
							<span class="text-base tabular-nums">{formatIdr(purchase.totalAmount)}</span>
						</div>
						<div class="flex items-center justify-between">
							<Typography variant="muted" as="span">Sudah Dibayar</Typography>
							<span class="font-medium text-success tabular-nums">
								{formatIdr(purchase.paidAmount)}
							</span>
						</div>
						<div class="flex items-center justify-between rounded-lg bg-surface-subtle p-3">
							<Typography variant="small" class="font-medium text-foreground">
								Sisa Hutang
							</Typography>
							<Typography
								variant="h4"
								as="span"
								class="font-semibold tabular-nums {purchase.remainingAmount > 0
									? 'text-warning'
									: 'text-foreground'}"
							>
								{formatIdr(purchase.remainingAmount)}
							</Typography>
						</div>
					</div>
				</Card>

				<Card class="p-5">
					<div class="mb-4 flex items-center justify-between">
						<Typography variant="h3" as="h2">Riwayat Pembayaran</Typography>
						<Typography variant="small" class="text-foreground-subtle">
							{purchase.payments.length} transaksi
						</Typography>
					</div>

					{#if purchase.payments.length === 0}
						<Typography variant="muted" as="p">
							Belum ada pembayaran tercatat untuk nota ini.
						</Typography>
					{:else}
						<div class="space-y-3">
							{#each purchase.payments as pay (pay.id)}
								<div class="rounded-lg border border-border bg-surface-subtle/50 p-3">
									<div class="flex items-start justify-between gap-2">
										<div>
											<div class="text-sm font-medium text-foreground">{pay.paymentNumber}</div>
											<Typography variant="small" class="text-foreground-subtle">
												{formatDateId(pay.paymentDate)} ·
												{PURCHASE_PAYMENT_METHOD_LABELS[pay.paymentMethod]}
											</Typography>
										</div>
										<span class="text-sm font-semibold text-success tabular-nums">
											{formatIdr(pay.amount)}
										</span>
									</div>
									{#if pay.referenceNumber || pay.notes}
										<Typography variant="small" class="mt-1.5 text-foreground-subtle">
											{[pay.referenceNumber, pay.notes].filter(Boolean).join(' — ')}
										</Typography>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</Card>
			</div>
		</div>
	{/if}
</div>

{#if purchase}
	<PurchasePaymentModal
		bind:open={detail.paymentModalOpen}
		purchaseNumber={purchase.purchaseNumber}
		remainingAmount={purchase.remainingAmount}
		isPaying={detail.isPaying}
		onSubmit={(input: RecordPaymentInput) => detail.recordPayment(input)}
	/>

	<PurchaseConfirmDialog
		bind:open={detail.confirmDialogOpen}
		purchaseLabel={purchase.purchaseNumber}
		totalAmount={purchase.totalAmount}
		isConfirming={detail.isConfirming}
		onConfirm={() => detail.confirmPurchase()}
	/>

	<PurchaseVoidDialog
		bind:open={detail.voidDialogOpen}
		purchaseNumber={purchase.purchaseNumber}
		isCancelling={detail.isCancelling}
		onConfirm={(reason: string) => detail.cancelPurchase(reason)}
	/>

	<PurchaseDeleteDialog
		bind:open={detail.deleteDialogOpen}
		purchaseNumber={purchase.purchaseNumber}
		isDeleting={detail.isDeleting}
		onConfirm={() => detail.deletePurchase()}
	/>
{/if}
