import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { Category, CategoryListParams, CategoryStatus } from '../../domain/category.entity';
import { categoryKeys } from '../../application/category.usecases';
import { categoryUseCases } from '../../infrastructure/category.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function useCategoryPage() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<CategoryStatus | 'ALL'>('ALL');
	let page = $state(1);

	let formOpen = $state(false);
	let editingCategory = $state<Category | null>(null);

	let deleteOpen = $state(false);
	let deletingCategory = $state<Category | null>(null);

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

	const listParams = $derived<CategoryListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter
	});

	const query = createQuery(() => ({
		queryKey: categoryKeys.list(listParams),
		queryFn: async () => {
			const result = await categoryUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const toggleStatusMutation = createMutation(() => ({
		mutationFn: async (target: Category) => {
			const nextStatus: CategoryStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await categoryUseCases.updateStatus(target.id, nextStatus);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(
				updated.status === 'ACTIVE'
					? `Kategori "${updated.name}" diaktifkan`
					: `Kategori "${updated.name}" dinonaktifkan`
			);
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: categoryKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: categoryKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger(error.message);
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await categoryUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			toast.success('Kategori berhasil dihapus');
			deleteOpen = false;
			deletingCategory = null;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: categoryKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: categoryKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger(error.message);
		}
	}));

	function openCreateModal(): void {
		editingCategory = null;
		formOpen = true;
	}

	function openEditModal(category: Category): void {
		editingCategory = category;
		formOpen = true;
	}

	function openDeleteDialog(category: Category): void {
		deletingCategory = category;
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deletingCategory) return;
		deleteMutation.mutate(deletingCategory.id);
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
		set statusFilter(value: CategoryStatus | 'ALL') {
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
		get editingCategory() {
			return editingCategory;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deletingCategory() {
			return deletingCategory;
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
