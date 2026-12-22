import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type {
	PurchaseListParams,
	PurchasePaymentStatus,
	PurchaseStatus,
	PurchaseSummary
} from '../../domain/purchase.entity';
import { purchaseKeys } from '../../application/purchase.usecases';
import { purchaseUseCases } from '../../infrastructure/purchase.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function usePurchaseList() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<PurchaseStatus | 'ALL'>('ALL');
	let paymentStatusFilter = $state<PurchasePaymentStatus | 'ALL'>('ALL');
	let page = $state(1);

	let deleteOpen = $state(false);
	let deletingPurchase = $state<PurchaseSummary | null>(null);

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
		void paymentStatusFilter;
		untrack(() => {
			if (page !== 1) {
				page = 1;
			}
		});
	});

	const listParams = $derived<PurchaseListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter,
		paymentStatus: paymentStatusFilter
	});

	const query = createQuery(() => ({
		queryKey: purchaseKeys.list(listParams),
		queryFn: async () => {
			const result = await purchaseUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await purchaseUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			toast.success('Draft pembelian dihapus', {
				description: `Draft "${deletingPurchase?.purchaseNumber ?? ''}" berhasil dihapus.`
			});
			deleteOpen = false;
			deletingPurchase = null;
			await queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
		},
		onError: (error) => {
			toast.danger('Gagal menghapus draft', {
				description: error instanceof Error ? error.message : 'Terjadi kesalahan.'
			});
		}
	}));

	function openDeleteDialog(target: PurchaseSummary) {
		deletingPurchase = target;
		deleteOpen = true;
	}

	function confirmDelete() {
		if (!deletingPurchase) return;
		deleteMutation.mutate(deletingPurchase.id);
	}

	function resetFilters() {
		searchInput = '';
		debouncedSearch = '';
		statusFilter = 'ALL';
		paymentStatusFilter = 'ALL';
		page = 1;
	}

	const isDeleting = $derived(deleteMutation.isPending);

	return {
		get searchInput() {
			return searchInput;
		},
		set searchInput(val: string) {
			searchInput = val;
		},
		get statusFilter() {
			return statusFilter;
		},
		set statusFilter(val: PurchaseStatus | 'ALL') {
			statusFilter = val;
		},
		get paymentStatusFilter() {
			return paymentStatusFilter;
		},
		set paymentStatusFilter(val: PurchasePaymentStatus | 'ALL') {
			paymentStatusFilter = val;
		},
		get page() {
			return page;
		},
		set page(val: number) {
			page = val;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(val: boolean) {
			deleteOpen = val;
		},
		get deletingPurchase() {
			return deletingPurchase;
		},
		query,
		get isDeleting() {
			return isDeleting;
		},
		openDeleteDialog,
		confirmDelete,
		resetFilters
	};
}
