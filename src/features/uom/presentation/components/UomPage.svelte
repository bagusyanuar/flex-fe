<script lang="ts">
	import type { Component } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Alert } from 'dystopia-linear-lib/components/alert';
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import {
		Breadcrumb,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from 'dystopia-linear-lib/components/breadcrumb';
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
	import IconCircleX from '~icons/lucide/circle-x';
	import IconRuler from '~icons/lucide/ruler';
	import IconSearch from '~icons/lucide/search';
	import type { Uom, UomStatus } from '../../domain/uom.entity';
	import { useUomPage } from '../hooks/use-uom-page.svelte';
	import UomDeleteDialog from './UomDeleteDialog.svelte';
	import UomFormModal from './UomFormModal.svelte';
	import UomRowActions from './UomRowActions.svelte';

	const STATUS_FILTER_OPTIONS: {
		value: UomStatus | 'ALL';
		label: string;
		icon?: Component<{ class?: string }>;
	}[] = [
		{ value: 'ALL', label: 'Semua' },
		{ value: 'ACTIVE', label: 'Aktif', icon: IconCheckCircle2 },
		{ value: 'INACTIVE', label: 'Tidak Aktif', icon: IconCircleX }
	];

	const uomPage = useUomPage();

	const items = $derived(uomPage.query.data?.items ?? []);
	const meta = $derived(uomPage.query.data?.meta);
	const hasActiveFilter = $derived(
		uomPage.searchInput.trim().length > 0 || uomPage.statusFilter !== 'ALL'
	);
</script>

<div class="flex w-full flex-col gap-6">
	<Breadcrumb>
		<BreadcrumbList>
			<BreadcrumbItem>
				<BreadcrumbLink
					href="/settings"
					onclick={(event: MouseEvent) => {
						event.preventDefault();
						void goto(resolve('/(app)/settings'));
					}}
				>
					Pengaturan
				</BreadcrumbLink>
			</BreadcrumbItem>
			<BreadcrumbSeparator />
			<BreadcrumbItem>
				<BreadcrumbPage>Satuan (UoM)</BreadcrumbPage>
			</BreadcrumbItem>
		</BreadcrumbList>
	</Breadcrumb>

	<header class="space-y-1">
		<Typography variant="h2" as="h1">Satuan (UoM)</Typography>
		<Typography variant="muted" as="p">
			Kelola kamus satuan global yang digunakan sebagai satuan dasar dan konversi material.
		</Typography>
	</header>

	<div class="flex flex-col gap-3">
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div class="w-full sm:max-w-xs">
					<TextField
						bind:value={uomPage.searchInput}
						placeholder="Cari kode atau nama satuan..."
						aria-label="Cari satuan"
					>
						{#snippet prefix()}
							<IconSearch class="size-4 text-foreground-subtle" />
						{/snippet}
					</TextField>
				</div>

				<Button onclick={() => uomPage.openCreateModal()}>
					<IconCirclePlus class="size-4" />
					Tambah Satuan
				</Button>
			</div>

			<div
				class="flex flex-wrap items-center gap-1.5"
				role="group"
				aria-label="Filter status satuan"
			>
				{#each STATUS_FILTER_OPTIONS as option (option.value)}
					{@const isSelected = uomPage.statusFilter === option.value}
					<button
						type="button"
						aria-pressed={isSelected}
						onclick={() => {
							uomPage.statusFilter = option.value;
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

		{#if uomPage.query.isPending}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<div class="space-y-3">
					{#each [1, 2, 3, 4, 5] as row (row)}
						<Skeleton class="h-10 w-full" />
					{/each}
				</div>
			</Card>
		{:else if uomPage.query.isError}
			<Card class="border border-border bg-surface p-6 shadow-xs">
				<Alert variant="danger">
					{#snippet icon()}
						<IconAlertCircle class="size-4" />
					{/snippet}
					{#snippet title()}Gagal memuat daftar satuan{/snippet}
					{#snippet description()}
						<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<Typography variant="small" as="span" class="text-inherit">
								{uomPage.query.error?.message ?? 'Terjadi kesalahan saat memuat data.'}
							</Typography>
							<Button variant="outline" size="sm" onclick={() => uomPage.query.refetch()}>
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
							<IconRuler class="size-6" />
						</div>
					{/snippet}
					{#snippet title()}
						<Typography variant="h4" as="span">
							{hasActiveFilter ? 'Satuan tidak ditemukan' : 'Belum ada satuan'}
						</Typography>
					{/snippet}
					{#snippet description()}
						<Typography variant="muted" as="span" class="max-w-sm text-center">
							{hasActiveFilter
								? 'Coba ubah kata kunci pencarian atau filter status yang dipilih.'
								: 'Tambahkan satuan dasar pertama seperti ROLL, LBR, atau DUS.'}
						</Typography>
					{/snippet}
					{#if hasActiveFilter}
						<Button variant="outline" size="sm" onclick={() => uomPage.resetFilters()}>
							Reset Filter
						</Button>
					{:else}
						<Button size="sm" onclick={() => uomPage.openCreateModal()}>
							<IconCirclePlus class="size-4" />
							Tambah Satuan
						</Button>
					{/if}
				</EmptyState>
			</Card>
		{:else}
			<Table class="shadow-xs">
				<TableHeader>
					<TableRow>
						<TableHead class="w-28">Kode</TableHead>
						<TableHead>Nama Satuan</TableHead>
						<TableHead class="hidden md:table-cell">Deskripsi</TableHead>
						<TableHead class="w-36">Desimal</TableHead>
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
							<TableCell>
								<Badge variant={item.allowDecimal ? 'info' : 'secondary'} size="sm">
									{item.allowDecimal ? 'Ya' : 'Bilangan Bulat'}
								</Badge>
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
									<UomRowActions
										uom={item}
										isTogglingStatus={uomPage.toggleStatusMutation.isPending}
										onEdit={(target: Uom) => uomPage.openEditModal(target)}
										onToggleStatus={(target: Uom) => uomPage.toggleStatusMutation.mutate(target)}
										onDelete={(target: Uom) => uomPage.openDeleteDialog(target)}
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
					Menampilkan {items.length} dari {meta.totalData} satuan
				</Typography>

				<div class="flex justify-end">
					<Pagination
						currentPage={meta.page}
						totalPages={Math.max(1, meta.totalPages)}
						size="sm"
						onPageChange={(nextPage) => {
							uomPage.page = nextPage;
						}}
					/>
				</div>
			</div>
		{/if}
	</div>
</div>

<UomFormModal bind:open={uomPage.formOpen} uom={uomPage.editingUom} />
<UomDeleteDialog
	bind:open={uomPage.deleteOpen}
	uom={uomPage.deletingUom}
	isDeleting={uomPage.deleteMutation.isPending}
	onConfirm={() => uomPage.confirmDelete()}
/>
