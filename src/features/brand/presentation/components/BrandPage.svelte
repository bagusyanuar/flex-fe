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
	import IconAward from '~icons/lucide/award';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconCirclePlus from '~icons/lucide/circle-plus';
	import IconCircleX from '~icons/lucide/circle-x';
	import IconSearch from '~icons/lucide/search';
	import type { Brand, BrandStatus } from '../../domain/brand.entity';
	import { useBrandPage } from '../hooks/use-brand-page.svelte';
	import BrandDeleteDialog from './BrandDeleteDialog.svelte';
	import BrandFormModal from './BrandFormModal.svelte';
	import BrandRowActions from './BrandRowActions.svelte';

	const STATUS_FILTER_OPTIONS: {
		value: BrandStatus | 'ALL';
		label: string;
		icon?: Component<{ class?: string }>;
	}[] = [
		{ value: 'ALL', label: 'Semua' },
		{ value: 'ACTIVE', label: 'Aktif', icon: IconCheckCircle2 },
		{ value: 'INACTIVE', label: 'Tidak Aktif', icon: IconCircleX }
	];

	const brandPage = useBrandPage();

	const items = $derived(brandPage.query.data?.items ?? []);
	const meta = $derived(brandPage.query.data?.meta);
	const hasActiveFilter = $derived(
		brandPage.searchInput.trim().length > 0 || brandPage.statusFilter !== 'ALL'
	);
</script>

<div class="flex w-full flex-col gap-6">
	<header class="flex items-start gap-3.5">
		<div
			class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground shadow-2xs"
		>
			<IconAward class="size-5" />
		</div>
		<div class="space-y-1">
			<Typography variant="h2" as="h1">Merek (Brand)</Typography>
			<Typography variant="muted" as="p">
				Kelola daftar merek atau pabrikan bahan digital printing yang digunakan di katalog produk.
			</Typography>
		</div>
	</header>

	<div class="flex flex-col gap-3">
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div class="w-full sm:max-w-xs">
					<TextField
						bind:value={brandPage.searchInput}
						placeholder="Cari kode atau nama merek..."
						aria-label="Cari merek"
					>
						{#snippet prefix()}
							<IconSearch class="size-4 text-foreground-subtle" />
						{/snippet}
					</TextField>
				</div>

				<Button onclick={() => brandPage.openCreateModal()}>
					<IconCirclePlus class="size-4" />
					Tambah Merek
				</Button>
			</div>

			<div
				class="flex flex-wrap items-center gap-1.5"
				role="group"
				aria-label="Filter status merek"
			>
				{#each STATUS_FILTER_OPTIONS as option (option.value)}
					{@const isSelected = brandPage.statusFilter === option.value}
					<button
						type="button"
						aria-pressed={isSelected}
						onclick={() => {
							brandPage.statusFilter = option.value;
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

		{#if brandPage.query.isPending}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<div class="space-y-3">
					{#each [1, 2, 3, 4, 5] as row (row)}
						<Skeleton class="h-10 w-full" />
					{/each}
				</div>
			</Card>
		{:else if brandPage.query.isError}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<Alert variant="danger">
					{#snippet icon()}
						<IconAlertCircle class="size-4" />
					{/snippet}
					{#snippet title()}Gagal memuat daftar merek{/snippet}
					{#snippet description()}
						<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<Typography variant="small" as="span" class="text-inherit">
								{brandPage.query.error?.message ?? 'Terjadi kesalahan saat memuat data.'}
							</Typography>
							<Button variant="outline" size="sm" onclick={() => brandPage.query.refetch()}>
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
							<IconAward class="size-6" />
						</div>
					{/snippet}
					{#snippet title()}
						<Typography variant="h4" as="span">
							{hasActiveFilter ? 'Merek tidak ditemukan' : 'Belum ada merek'}
						</Typography>
					{/snippet}
					{#snippet description()}
						<Typography variant="muted" as="span" class="max-w-sm text-center">
							{hasActiveFilter
								? 'Coba ubah kata kunci pencarian atau filter status yang dipilih.'
								: 'Tambahkan merek bahan pertama seperti Ritrama, Oracal, atau Maxdecal.'}
						</Typography>
					{/snippet}
					{#if hasActiveFilter}
						<Button variant="outline" size="sm" onclick={() => brandPage.resetFilters()}>
							Reset Filter
						</Button>
					{:else}
						<Button size="sm" onclick={() => brandPage.openCreateModal()}>
							<IconCirclePlus class="size-4" />
							Tambah Merek
						</Button>
					{/if}
				</EmptyState>
			</Card>
		{:else}
			<Table class="shadow-xs">
				<TableHeader>
					<TableRow>
						<TableHead class="w-32">Kode</TableHead>
						<TableHead class="w-48">Nama Merek</TableHead>
						<TableHead class="hidden md:table-cell">Deskripsi</TableHead>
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
							<TableCell class="font-medium text-foreground">{item.code}</TableCell>
							<TableCell>{item.name}</TableCell>
							<TableCell class="hidden max-w-md truncate text-foreground-muted md:table-cell">
								{item.description ?? '-'}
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
									<BrandRowActions
										brand={item}
										isTogglingStatus={brandPage.toggleStatusMutation.isPending}
										onEdit={(target: Brand) => brandPage.openEditModal(target)}
										onToggleStatus={(target: Brand) =>
											brandPage.toggleStatusMutation.mutate(target)}
										onDelete={(target: Brand) => brandPage.openDeleteDialog(target)}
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
					Menampilkan {items.length} dari {meta.totalData} merek
				</Typography>

				<div class="flex justify-end">
					<Pagination
						currentPage={meta.page}
						totalPages={Math.max(1, meta.totalPages)}
						size="sm"
						onPageChange={(nextPage) => {
							brandPage.page = nextPage;
						}}
					/>
				</div>
			</div>
		{/if}
	</div>
</div>

<BrandFormModal bind:open={brandPage.formOpen} brand={brandPage.editingBrand} />
<BrandDeleteDialog
	bind:open={brandPage.deleteOpen}
	brand={brandPage.deletingBrand}
	isDeleting={brandPage.deleteMutation.isPending}
	onConfirm={() => brandPage.confirmDelete()}
/>
