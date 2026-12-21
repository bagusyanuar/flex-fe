import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { Supplier, SupplierListParams, SupplierStatus } from '../../domain/supplier.entity';
import { supplierKeys } from '../../application/supplier.usecases';
import { supplierUseCases } from '../../infrastructure/supplier.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function useSupplierPage() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<SupplierStatus | 'ALL'>('ALL');
	let page = $state(1);

	let formOpen = $state(false);
	let editingSupplier = $state<Supplier | null>(null);

	let deleteOpen = $state(false);
	let deletingSupplier = $state<Supplier | null>(null);

	$effect(() => {
		const value = searchInput;
		const timer = setTimeout(() => {
			debouncedSearch = value;
		}, SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		void debouncedSearch;
		void statusFilter;
		untrack(() => {
			if (page !== 1) {
				page = 1;
			}
		});
	});

	const listParams = $derived<SupplierListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter
	});

	const query = createQuery(() => ({
		queryKey: supplierKeys.list(listParams),
		queryFn: async () => {
			const result = await supplierUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const toggleStatusMutation = createMutation(() => ({
		mutationFn: async (target: Supplier) => {
			const nextStatus: SupplierStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await supplierUseCases.updateStatus(target.id, nextStatus);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(
				updated.status === 'ACTIVE' ? 'Supplier diaktifkan' : 'Supplier dinonaktifkan',
				{
					description:
						updated.status === 'ACTIVE'
							? `Supplier "${updated.name}" kini tersedia untuk transaksi pembelian.`
							: `Supplier "${updated.name}" dinonaktifkan dari daftar aktif.`
				}
			);
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: supplierKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: supplierKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status supplier', { description: error.message });
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await supplierUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			const deletedName = deletingSupplier?.name;
			toast.success('Supplier berhasil dihapus', {
				description: deletedName
					? `Supplier "${deletedName}" telah dihapus dari daftar.`
					: 'Data supplier telah dihapus dari daftar.'
			});
			deleteOpen = false;
			deletingSupplier = null;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: supplierKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: supplierKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal menghapus supplier', { description: error.message });
		}
	}));

	function openCreateModal(): void {
		editingSupplier = null;
		formOpen = true;
	}

	function openEditModal(supplier: Supplier): void {
		editingSupplier = supplier;
		formOpen = true;
	}

	function openDeleteDialog(supplier: Supplier): void {
		deletingSupplier = supplier;
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deletingSupplier) return;
		deleteMutation.mutate(deletingSupplier.id);
	}

	function resetFilters(): void {
		searchInput = '';
		debouncedSearch = '';
		statusFilter = 'ALL';
		page = 1;
	}

	return {
		get searchInput() {
			return searchInput;
		},
		set searchInput(value: string) {
			searchInput = value;
		},
		get statusFilter() {
			return statusFilter;
		},
		set statusFilter(value: SupplierStatus | 'ALL') {
			statusFilter = value;
		},
		get page() {
			return page;
		},
		set page(value: number) {
			page = value;
		},
		get formOpen() {
			return formOpen;
		},
		set formOpen(value: boolean) {
			formOpen = value;
		},
		get editingSupplier() {
			return editingSupplier;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deletingSupplier() {
			return deletingSupplier;
		},
		query,
		toggleStatusMutation,
		deleteMutation,
		openCreateModal,
		openEditModal,
		openDeleteDialog,
		confirmDelete,
		resetFilters
	};
}
