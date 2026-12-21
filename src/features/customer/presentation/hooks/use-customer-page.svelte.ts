import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { Customer, CustomerListParams, CustomerStatus } from '../../domain/customer.entity';
import { customerKeys } from '../../application/customer.usecases';
import { customerUseCases } from '../../infrastructure/customer.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export function useCustomerPage() {
	const queryClient = useQueryClient();

	let searchInput = $state('');
	let debouncedSearch = $state('');
	let statusFilter = $state<CustomerStatus | 'ALL'>('ALL');
	let page = $state(1);

	let formOpen = $state(false);
	let editingCustomer = $state<Customer | null>(null);

	let deleteOpen = $state(false);
	let deletingCustomer = $state<Customer | null>(null);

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

	const listParams = $derived<CustomerListParams>({
		page,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedSearch.trim() || undefined,
		status: statusFilter
	});

	const query = createQuery(() => ({
		queryKey: customerKeys.list(listParams),
		queryFn: async () => {
			const result = await customerUseCases.list(listParams);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const toggleStatusMutation = createMutation(() => ({
		mutationFn: async (target: Customer) => {
			const nextStatus: CustomerStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await customerUseCases.updateStatus(target.id, nextStatus);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(
				updated.status === 'ACTIVE' ? 'Customer diaktifkan' : 'Customer dinonaktifkan',
				{
					description:
						updated.status === 'ACTIVE'
							? `Customer "${updated.name}" kini tersedia untuk transaksi penjualan.`
							: `Customer "${updated.name}" dinonaktifkan dari daftar aktif.`
				}
			);
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: customerKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: customerKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status customer', { description: error.message });
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (id: string) => {
			const result = await customerUseCases.delete(id);
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			const deletedName = deletingCustomer?.name;
			toast.success('Customer berhasil dihapus', {
				description: deletedName
					? `Customer "${deletedName}" telah dihapus dari daftar.`
					: 'Data customer telah dihapus dari daftar.'
			});
			deleteOpen = false;
			deletingCustomer = null;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: customerKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: customerKeys.lookups() })
			]);
		},
		onError: (error: Error) => {
			toast.danger('Gagal menghapus customer', { description: error.message });
		}
	}));

	function openCreateModal(): void {
		editingCustomer = null;
		formOpen = true;
	}

	function openEditModal(customer: Customer): void {
		editingCustomer = customer;
		formOpen = true;
	}

	function openDeleteDialog(customer: Customer): void {
		deletingCustomer = customer;
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deletingCustomer) return;
		deleteMutation.mutate(deletingCustomer.id);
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
		set statusFilter(value: CustomerStatus | 'ALL') {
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
		get editingCustomer() {
			return editingCustomer;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deletingCustomer() {
			return deletingCustomer;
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
