<script lang="ts">
	import type { Component } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card } from 'dystopia-linear-lib/components/card';
	import { EmptyState } from 'dystopia-linear-lib/components/empty-state';
	import { Pagination } from 'dystopia-linear-lib/components/pagination';
	import { Skeleton } from 'dystopia-linear-lib/components/skeleton';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from 'dystopia-linear-lib/components/table';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconClock from '~icons/lucide/clock';
	import IconEye from '~icons/lucide/eye';
	import IconFileEdit from '~icons/lucide/file-edit';
	import IconFileText from '~icons/lucide/file-text';
	import IconSearch from '~icons/lucide/search';
	import IconShoppingCart from '~icons/lucide/shopping-cart';
	import IconTrash2 from '~icons/lucide/trash-2';
	import IconWallet from '~icons/lucide/wallet';
	import type { PurchasePaymentStatus, PurchaseStatus } from '../../domain/purchase.entity';
	import PurchaseDeleteDialog from '../components/PurchaseDeleteDialog.svelte';
	import PurchasePaymentBadge from '../components/PurchasePaymentBadge.svelte';
	import PurchaseStatusBadge from '../components/PurchaseStatusBadge.svelte';
	import { usePurchaseList } from '../hooks/use-purchase-list.svelte';
	import { formatDateId, formatIdr } from '../utils/purchase-format';

	const STATUS_FILTERS: {
		value: PurchaseStatus | 'ALL';
		label: string;
		icon?: Component<{ class?: string }>;
	}[] = [
		{ value: 'ALL', label: 'Semua Status' },
		{ value: 'DRAFT', label: 'Draft', icon: IconFileText },
		{ value: 'CONFIRMED', label: 'Dikonfirmasi', icon: IconCheckCircle2 },
		{ value: 'CANCELLED', label: 'Dibatalkan' }
	];

	const PAYMENT_FILTERS: {
		value: PurchasePaymentStatus | 'ALL';
		label: string;
	}[] = [
		{ value: 'ALL', label: 'Semua Bayar' },
		{ value: 'UNPAID', label: 'Belum Bayar' },
		{ value: 'PARTIAL', label: 'Sebagian' },
		{ value: 'PAID', label: 'Lunas' }
	];

	const listState = usePurchaseList();

	const items = $derived(listState.query.data?.items ?? []);
	const meta = $derived(listState.query.data?.meta);
	const stats = $derived(listState.query.data?.stats);
	const hasActiveFilter = $derived(
		listState.searchInput.trim().length > 0 ||
			listState.statusFilter !== 'ALL' ||
			listState.paymentStatusFilter !== 'ALL'
	);
</script>

<div class="flex w-full flex-col gap-6">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div class="flex items-start gap-3.5">
			<div
				class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground shadow-2xs"
			>
				<IconShoppingCart class="size-5" />
			</div>
			<div class="space-y-1">
				<Typography variant="h2" as="h1">Pembelian (Direct Purchase)</Typography>
				<Typography variant="muted" as="p">
					Catat pembelian bahan dari supplier, tambah stok otomatis, dan pantau pembayaran hutang.
				</Typography>
			</div>
		</div>

		<Button onclick={() => goto(resolve('/(app)/purchasing/new'))}>
			<IconCirclePlus class="size-4" />
			Buat Pembelian
		</Button>
	</header>

	<!-- KPI Summary Cards -->
	<div class="grid gap-4 sm:grid-cols-3">
		<Card class="p-4">
			<div class="flex items-center justify-between">
				<Typography variant="small" class="font-medium text-foreground-subtle">
					Total Pembelian (Confirmed)
				</Typography>
				<IconShoppingCart class="size-4 text-foreground-subtle" />
			</div>
			{#if listState.query.isPending}
				<Skeleton class="mt-2 h-7 w-36" />
			{:else}
				<Typography variant="h3" as="p" class="mt-2 font-semibold tabular-nums">
					{formatIdr(stats?.totalConfirmedAmount ?? 0)}
				</Typography>
			{/if}
		</Card>

		<Card class="p-4">
			<div class="flex items-center justify-between">
				<Typography variant="small" class="font-medium text-foreground-subtle">
					Sisa Hutang Supplier (AP)
				</Typography>
				<IconWallet class="size-4 text-warning" />
			</div>
			{#if listState.query.isPending}
				<Skeleton class="mt-2 h-7 w-36" />
			{:else}
				<Typography variant="h3" as="p" class="mt-2 font-semibold text-foreground tabular-nums">
					{formatIdr(stats?.totalOutstandingAmount ?? 0)}
				</Typography>
				<Typography variant="small" class="mt-1 text-foreground-subtle">
					{stats?.unpaidOrPartialCount ?? 0} nota belum lunas
				</Typography>
			{/if}
		</Card>

		<Card class="p-4">
			<div class="flex items-center justify-between">
				<Typography variant="small" class="font-medium text-foreground-subtle">
					Draft Menunggu Konfirmasi
				</Typography>
				<IconClock class="size-4 text-foreground-subtle" />
			</div>
			{#if listState.query.isPending}
				<Skeleton class="mt-2 h-7 w-16" />
			{:else}
				<Typography variant="h3" as="p" class="mt-2 font-semibold tabular-nums">
					{stats?.draftCount ?? 0} Draft
				</Typography>
				<Typography variant="small" class="mt-1 text-foreground-subtle">
					Belum memengaruhi stok gudang
				</Typography>
			{/if}
		</Card>
	</div>

	<!-- Filter & Search -->
	<div class="flex flex-col gap-3">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="w-full sm:max-w-sm">
				<TextField
					bind:value={listState.searchInput}
					placeholder="Cari no. pembelian, faktur, atau supplier..."
					aria-label="Cari pembelian"
				>
					{#snippet prefix()}
						<IconSearch class="size-4 text-foreground-subtle" />
					{/snippet}
				</TextField>
			</div>

			{#if hasActiveFilter}
				<Button variant="ghost" size="sm" onclick={() => listState.resetFilters()}>
					Reset Filter
				</Button>
			{/if}
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3">
			<div
				class="flex flex-wrap items-center gap-1.5"
				role="group"
				aria-label="Filter status dokumen"
			>
				{#each STATUS_FILTERS as opt (opt.value)}
					{@const active = listState.statusFilter === opt.value}
					<Button
						size="sm"
						variant={active ? 'default' : 'outline'}
						onclick={() => (listState.statusFilter = opt.value)}
					>
						{#if opt.icon}
							{@const Icon = opt.icon}
							<Icon class="size-3.5" />
						{/if}
						{opt.label}
					</Button>
				{/each}
			</div>

			<div
				class="flex flex-wrap items-center gap-1.5"
				role="group"
				aria-label="Filter status bayar"
			>
				{#each PAYMENT_FILTERS as opt (opt.value)}
					{@const active = listState.paymentStatusFilter === opt.value}
					<Button
						size="sm"
						variant={active ? 'default' : 'ghost'}
						onclick={() => (listState.paymentStatusFilter = opt.value)}
					>
						{opt.label}
					</Button>
				{/each}
			</div>
		</div>
	</div>

	<!-- Data Table States: isError -> isPending -> Empty -> Populated -->
	{#if listState.query.isError}
		<Alert variant="danger">
			{#snippet icon()}
				<IconAlertCircle class="size-4" />
			{/snippet}
			{#snippet title()}
				Gagal memuat data pembelian
			{/snippet}
			{#snippet description()}
				{listState.query.error instanceof Error
					? listState.query.error.message
					: 'Terjadi kesalahan saat mengambil daftar pembelian.'}
			{/snippet}
		</Alert>
	{:else if listState.query.isPending}
		<Card class="overflow-hidden p-4">
			<div class="space-y-3">
				{#each [1, 2, 3, 4, 5] as n (n)}
					<Skeleton class="h-11 w-full" />
				{/each}
			</div>
		</Card>
	{:else if items.length === 0}
		<Card class="p-8">
			<EmptyState>
				{#snippet icon()}
					<IconShoppingCart class="size-10 text-foreground-subtle" />
				{/snippet}
				{#snippet title()}
					<Typography variant="h4" as="span">
						{hasActiveFilter ? 'Tidak ada pembelian yang cocok' : 'Belum ada transaksi pembelian'}
					</Typography>
				{/snippet}
				{#snippet description()}
					<Typography variant="muted" as="span">
						{hasActiveFilter
							? 'Ubah kata kunci pencarian atau reset filter untuk melihat semua transaksi.'
							: 'Mulai catat pembelian bahan dari supplier untuk menambah stok gudang.'}
					</Typography>
				{/snippet}
				<div class="mt-4">
					{#if hasActiveFilter}
						<Button variant="outline" onclick={() => listState.resetFilters()}>Reset Filter</Button>
					{:else}
						<Button onclick={() => goto(resolve('/(app)/purchasing/new'))}>
							<IconCirclePlus class="size-4" />
							Buat Pembelian Pertama
						</Button>
					{/if}
				</div>
			</EmptyState>
		</Card>
	{:else}
		<Card
			class="overflow-hidden transition-opacity {listState.query.isFetching
				? 'opacity-60'
				: 'opacity-100'}"
			aria-busy={listState.query.isFetching}
		>
			<Table class="rounded-none! border-0!">
				<TableHeader>
					<TableRow>
						<TableHead>No. Pembelian</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead>Supplier &amp; Faktur</TableHead>
						<TableHead class="text-right">Total Nota</TableHead>
						<TableHead class="text-right">Sisa Hutang</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Pembayaran</TableHead>
						<TableHead class="text-right">Aksi</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{#each items as row (row.id)}
						<TableRow
							class="cursor-pointer hover:bg-surface-subtle"
							onclick={() => goto(resolve('/(app)/purchasing/[id]', { id: row.id }))}
						>
							<TableCell class="font-medium text-foreground">
								<div>{row.purchaseNumber}</div>
								<Typography variant="small" class="text-foreground-subtle">
									{row.itemCount} item
								</Typography>
							</TableCell>
							<TableCell>
								<div class="text-sm text-foreground">{formatDateId(row.purchaseDate)}</div>
								{#if row.dueDate}
									<Typography variant="small" class="text-foreground-subtle">
										Jatuh tempo: {formatDateId(row.dueDate)}
									</Typography>
								{/if}
							</TableCell>
							<TableCell>
								<div class="font-medium text-foreground">{row.supplierName}</div>
								{#if row.supplierInvoiceNumber}
									<Typography variant="small" class="text-foreground-subtle">
										Faktur: {row.supplierInvoiceNumber}
									</Typography>
								{/if}
							</TableCell>
							<TableCell class="text-right font-medium tabular-nums">
								{formatIdr(row.totalAmount)}
							</TableCell>
							<TableCell class="text-right tabular-nums">
								{#if row.status === 'CANCELLED'}
									<span class="text-foreground-subtle">—</span>
								{:else if row.remainingAmount > 0}
									<span class="font-medium text-warning">{formatIdr(row.remainingAmount)}</span>
								{:else}
									<span class="text-foreground-subtle">{formatIdr(0)}</span>
								{/if}
							</TableCell>
							<TableCell>
								<PurchaseStatusBadge status={row.status} />
							</TableCell>
							<TableCell>
								{#if row.status === 'CONFIRMED'}
									<PurchasePaymentBadge status={row.paymentStatus} />
								{:else}
									<span class="text-xs text-foreground-subtle">—</span>
								{/if}
							</TableCell>
							<TableCell class="text-right" onclick={(e) => e.stopPropagation()}>
								<div class="flex items-center justify-end gap-1">
									<Button
										variant="ghost"
										size="sm"
										aria-label="Lihat detail pembelian"
										onclick={() => goto(resolve('/(app)/purchasing/[id]', { id: row.id }))}
									>
										<IconEye class="size-4" />
									</Button>
									{#if row.status === 'DRAFT'}
										<Button
											variant="ghost"
											size="sm"
											aria-label="Edit draft pembelian"
											onclick={() => goto(resolve('/(app)/purchasing/[id]/edit', { id: row.id }))}
										>
											<IconFileEdit class="size-4" />
										</Button>
										<Button
											variant="ghost"
											size="sm"
											aria-label="Hapus draft pembelian"
											class="text-danger hover:text-danger"
											onclick={() => listState.openDeleteDialog(row)}
										>
											<IconTrash2 class="size-4" />
										</Button>
									{/if}
								</div>
							</TableCell>
						</TableRow>
					{/each}
				</TableBody>
			</Table>

			{#if meta && meta.totalPages > 1}
				<div class="flex items-center justify-between border-t border-border px-4 py-3">
					<Typography variant="small" class="text-foreground-subtle">
						Halaman {meta.page} dari {meta.totalPages} ({meta.totalData} transaksi)
					</Typography>
					<Pagination
						currentPage={meta.page}
						totalPages={Math.max(1, meta.totalPages)}
						size="sm"
						onPageChange={(next) => (listState.page = next)}
					/>
				</div>
			{/if}
		</Card>
	{/if}
</div>

<PurchaseDeleteDialog
	bind:open={listState.deleteOpen}
	purchaseNumber={listState.deletingPurchase?.purchaseNumber ?? ''}
	isDeleting={listState.isDeleting}
	onConfirm={() => listState.confirmDelete()}
/>
