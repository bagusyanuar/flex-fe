<script lang="ts">
	import type { Component } from 'svelte';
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
	import IconBuilding2 from '~icons/lucide/building-2';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconCircleX from '~icons/lucide/circle-x';
	import IconSearch from '~icons/lucide/search';
	import type { Customer, CustomerStatus } from '../../domain/customer.entity';
	import { useCustomerPage } from '../hooks/use-customer-page.svelte';
	import CustomerDeleteDialog from './CustomerDeleteDialog.svelte';
	import CustomerFormModal from './CustomerFormModal.svelte';
	import CustomerRowActions from './CustomerRowActions.svelte';

	const STATUS_FILTER_OPTIONS: {
		value: CustomerStatus | 'ALL';
		label: string;
		icon?: Component<{ class?: string }>;
	}[] = [
		{ value: 'ALL', label: 'Semua' },
		{ value: 'ACTIVE', label: 'Aktif', icon: IconCheckCircle2 },
		{ value: 'INACTIVE', label: 'Tidak Aktif', icon: IconCircleX }
	];

	const customerPage = useCustomerPage();

	const items = $derived(customerPage.query.data?.items ?? []);
	const meta = $derived(customerPage.query.data?.meta);
	const hasActiveFilter = $derived(
		customerPage.searchInput.trim().length > 0 || customerPage.statusFilter !== 'ALL'
	);
</script>

<div class="flex w-full flex-col gap-6">
	<header class="flex items-start gap-3.5">
		<div
			class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground shadow-2xs"
		>
			<IconBuilding2 class="size-5" />
		</div>
		<div class="space-y-1">
			<Typography variant="h2" as="h1">Customer B2B</Typography>
			<Typography variant="muted" as="p">
				Kelola daftar pelanggan percetakan, advertising, dan reseller beserta nomor kontak dan
				alamat pengiriman.
			</Typography>
		</div>
	</header>

	<div class="flex flex-col gap-3">
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div class="w-full sm:max-w-xs">
					<TextField
						bind:value={customerPage.searchInput}
						placeholder="Cari nama, no. HP, atau alamat..."
						aria-label="Cari customer"
					>
						{#snippet prefix()}
							<IconSearch class="size-4 text-foreground-subtle" />
						{/snippet}
					</TextField>
				</div>

				<Button onclick={() => customerPage.openCreateModal()}>
					<IconCirclePlus class="size-4" />
					Tambah Customer
				</Button>
			</div>

			<div
				class="flex flex-wrap items-center gap-1.5"
				role="group"
				aria-label="Filter status customer"
			>
				{#each STATUS_FILTER_OPTIONS as option (option.value)}
					{@const isSelected = customerPage.statusFilter === option.value}
					<button
						type="button"
						aria-pressed={isSelected}
						onclick={() => {
							customerPage.statusFilter = option.value;
						}}
						class={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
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

		{#if customerPage.query.isPending}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<div class="space-y-3">
					{#each [1, 2, 3, 4, 5] as row (row)}
						<Skeleton class="h-10 w-full" />
					{/each}
				</div>
			</Card>
		{:else if customerPage.query.isError}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<Alert variant="danger">
					{#snippet icon()}
						<IconAlertCircle class="size-4" />
					{/snippet}
					{#snippet title()}Gagal memuat daftar customer{/snippet}
					{#snippet description()}
						<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<Typography variant="small" as="span" class="text-inherit">
								{customerPage.query.error?.message ?? 'Terjadi kesalahan saat memuat data.'}
							</Typography>
							<Button variant="outline" size="sm" onclick={() => customerPage.query.refetch()}>
								Coba Lagi
							</Button>
						</div>
					{/snippet}
				</Alert>
			</Card>
		{:else if items.length === 0}
			<Card class="border border-border bg-surface py-12 shadow-xs">
				<EmptyState>
					{#snippet icon()}
						<div
							class="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground-subtle"
						>
							<IconBuilding2 class="size-6" />
						</div>
					{/snippet}
					{#snippet title()}
						<Typography variant="h4" as="span">
							{hasActiveFilter ? 'Customer tidak ditemukan' : 'Belum ada customer'}
						</Typography>
					{/snippet}
					{#snippet description()}
						<Typography variant="muted" as="span" class="max-w-sm text-center">
							{hasActiveFilter
								? 'Coba ubah kata kunci pencarian atau filter status yang dipilih.'
								: 'Tambahkan customer pertama untuk mulai mencatat pelanggan percetakan dan reseller.'}
						</Typography>
					{/snippet}
					{#if hasActiveFilter}
						<Button variant="outline" size="sm" onclick={() => customerPage.resetFilters()}>
							Reset Filter
						</Button>
					{:else}
						<Button size="sm" onclick={() => customerPage.openCreateModal()}>
							<IconCirclePlus class="size-4" />
							Tambah Customer
						</Button>
					{/if}
				</EmptyState>
			</Card>
		{:else}
			<Table class="shadow-xs">
				<TableHeader>
					<TableRow>
						<TableHead class="w-64">Nama</TableHead>
						<TableHead class="hidden md:table-cell">Alamat</TableHead>
						<TableHead class="w-36 text-center">
							<span class="block w-full text-center">Status</span>
						</TableHead>
						<TableHead class="w-12">
							<span class="sr-only">Aksi</span>
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{#each items as item (item.id)}
						<TableRow>
							<TableCell>
								<div class="flex flex-col">
									<span class="font-medium text-foreground">{item.name}</span>
									{#if item.phone}
										<span class="text-xs text-foreground-subtle">{item.phone}</span>
									{/if}
								</div>
							</TableCell>
							<TableCell class="hidden max-w-md truncate text-foreground-muted md:table-cell">
								{item.address ?? '-'}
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
									<CustomerRowActions
										customer={item}
										isTogglingStatus={customerPage.toggleStatusMutation.isPending}
										onEdit={(target: Customer) => customerPage.openEditModal(target)}
										onToggleStatus={(target: Customer) =>
											customerPage.toggleStatusMutation.mutate(target)}
										onDelete={(target: Customer) => customerPage.openDeleteDialog(target)}
									/>
								</div>
							</TableCell>
						</TableRow>
					{/each}
				</TableBody>
			</Table>
		{/if}

		{#if meta && meta.totalData > 0}
			<div class="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
				<Typography variant="small" as="p" class="text-foreground-subtle">
					Menampilkan {items.length} dari {meta.totalData} customer
				</Typography>

				<div class="flex justify-end">
					<Pagination
						currentPage={meta.page}
						totalPages={Math.max(1, meta.totalPages)}
						size="sm"
						onPageChange={(nextPage) => {
							customerPage.page = nextPage;
						}}
					/>
				</div>
			</div>
		{/if}
	</div>
</div>

<CustomerFormModal bind:open={customerPage.formOpen} customer={customerPage.editingCustomer} />
<CustomerDeleteDialog
	bind:open={customerPage.deleteOpen}
	customer={customerPage.deletingCustomer}
	isDeleting={customerPage.deleteMutation.isPending}
	onConfirm={() => customerPage.confirmDelete()}
/>
