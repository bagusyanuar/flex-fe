import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { Brand, BrandListParams, BrandStatus } from '../../domain/brand.entity';
import { brandKeys } from '../../application/brand.usecases';
import { brandUseCases } from '../../infrastructure/brand.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function useBrandPage() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<BrandStatus | 'ALL'>('ALL');
	let page = $state(1);

	let formOpen = $state(false);
	let editingBrand = $state<Brand | null>(null);

	let deleteOpen = $state(false);
	let deletingBrand = $state<Brand | null>(null);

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

	const listParams = $derived<BrandListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter
	});

	const query = createQuery(() => ({
		queryKey: brandKeys.list(listParams),
		queryFn: async () => {
			const result = await brandUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const toggleStatusMutation = createMutation(() => ({
		mutationFn: async (target: Brand) => {
			const nextStatus: BrandStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await brandUseCases.updateStatus(target.id, nextStatus);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(updated.status === 'ACTIVE' ? 'Merek diaktifkan' : 'Merek dinonaktifkan', {
				description:
					updated.status === 'ACTIVE'
						? `Merek "${updated.name}" kini tersedia untuk digunakan.`
						: `Merek "${updated.name}" dinonaktifkan dari daftar aktif.`
			});
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: brandKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status merek', { description: error.message });
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await brandUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			const deletedName = deletingBrand?.name;
			toast.success('Merek berhasil dihapus', {
				description: deletedName
					? `Merek "${deletedName}" telah dihapus dari daftar.`
					: 'Data merek telah dihapus dari daftar.'
			});
			deleteOpen = false;
			deletingBrand = null;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: brandKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal menghapus merek', { description: error.message });
		}
	}));

	function openCreateModal(): void {
		editingBrand = null;
		formOpen = true;
	}

	function openEditModal(brand: Brand): void {
		editingBrand = brand;
		formOpen = true;
	}

	function openDeleteDialog(brand: Brand): void {
		deletingBrand = brand;
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deletingBrand) return;
		deleteMutation.mutate(deletingBrand.id);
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
		set statusFilter(value: BrandStatus | 'ALL') {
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
		get editingBrand() {
			return editingBrand;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deletingBrand() {
			return deletingBrand;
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
