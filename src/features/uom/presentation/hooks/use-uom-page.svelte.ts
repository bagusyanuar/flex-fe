import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { Uom, UomListParams, UomStatus } from '../../domain/uom.entity';
import { uomKeys } from '../../application/uom.usecases';
import { uomUseCases } from '../../infrastructure/uom.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function useUomPage() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<UomStatus | 'ALL'>('ALL');
	let page = $state(1);

	let formOpen = $state(false);
	let editingUom = $state<Uom | null>(null);

	let deleteOpen = $state(false);
	let deletingUom = $state<Uom | null>(null);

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

	const listParams = $derived<UomListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter
	});

	const query = createQuery(() => ({
		queryKey: uomKeys.list(listParams),
		queryFn: async () => {
			const result = await uomUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const toggleStatusMutation = createMutation(() => ({
		mutationFn: async (target: Uom) => {
			const nextStatus: UomStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await uomUseCases.updateStatus(target.id, nextStatus);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(updated.status === 'ACTIVE' ? 'Satuan diaktifkan' : 'Satuan dinonaktifkan', {
				description:
					updated.status === 'ACTIVE'
						? `Satuan "${updated.name}" kini tersedia untuk digunakan.`
						: `Satuan "${updated.name}" dinonaktifkan dari daftar aktif.`
			});
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: uomKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status satuan', { description: error.message });
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await uomUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			const deletedName = deletingUom?.name;
			toast.success('Satuan berhasil dihapus', {
				description: deletedName
					? `Satuan "${deletedName}" telah dihapus dari daftar.`
					: 'Data satuan telah dihapus dari daftar.'
			});
			deleteOpen = false;
			deletingUom = null;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: uomKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal menghapus satuan', { description: error.message });
		}
	}));

	function openCreateModal(): void {
		editingUom = null;
		formOpen = true;
	}

	function openEditModal(uom: Uom): void {
		editingUom = uom;
		formOpen = true;
	}

	function openDeleteDialog(uom: Uom): void {
		deletingUom = uom;
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deletingUom) return;
		deleteMutation.mutate(deletingUom.id);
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
		set statusFilter(value: UomStatus | 'ALL') {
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
		get editingUom() {
			return editingUom;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deletingUom() {
			return deletingUom;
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
