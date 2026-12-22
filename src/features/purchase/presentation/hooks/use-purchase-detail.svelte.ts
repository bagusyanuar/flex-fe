import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { createMutation, createQuery, useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { RecordPaymentInput } from '../../domain/purchase.entity';
import { purchaseKeys } from '../../application/purchase.usecases';
import { purchaseUseCases } from '../../infrastructure/purchase.container';

export function usePurchaseDetail(purchaseId: () => string) {
	const queryClient = useQueryClient();

	let paymentModalOpen = $state(false);
	let confirmDialogOpen = $state(false);
	let voidDialogOpen = $state(false);
	let deleteDialogOpen = $state(false);

	const query = createQuery(() => ({
		queryKey: purchaseKeys.detail(purchaseId()),
		queryFn: async () => {
			const result = await purchaseUseCases.getById(purchaseId());
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		}
	}));

	async function invalidatePurchase() {
		await Promise.all([
			queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(purchaseId()) }),
			queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() })
		]);
	}

	const confirmMutation = createMutation(() => ({
		mutationFn: async () => {
			const result = await purchaseUseCases.confirm(purchaseId());
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success('Pembelian dikonfirmasi', {
				description: `Nota ${updated.purchaseNumber} diposting. Stok gudang bertambah sesuai konversi UoM.`
			});
			confirmDialogOpen = false;
			await invalidatePurchase();
		},
		onError: (error) => {
			toast.danger('Gagal mengonfirmasi pembelian', {
				description: error instanceof Error ? error.message : 'Terjadi kesalahan.'
			});
		}
	}));

	const cancelMutation = createMutation(() => ({
		mutationFn: async (reason: string) => {
			const result = await purchaseUseCases.cancel(purchaseId(), { reason });
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success('Pembelian dibatalkan (Void)', {
				description: `Nota ${updated.purchaseNumber} dibatalkan dan mutasi stok telah dibalik.`
			});
			voidDialogOpen = false;
			await invalidatePurchase();
		},
		onError: (error) => {
			toast.danger('Gagal membatalkan pembelian', {
				description: error instanceof Error ? error.message : 'Terjadi kesalahan.'
			});
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async () => {
			const result = await purchaseUseCases.delete(purchaseId());
			if (!result.ok) {
				throw result.error;
			}
		},
		onSuccess: async () => {
			toast.success('Draft pembelian dihapus');
			deleteDialogOpen = false;
			await queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
			await goto(resolve('/(app)/purchasing'));
		},
		onError: (error) => {
			toast.danger('Gagal menghapus draft', {
				description: error instanceof Error ? error.message : 'Terjadi kesalahan.'
			});
		}
	}));

	const recordPaymentMutation = createMutation(() => ({
		mutationFn: async (input: RecordPaymentInput) => {
			const result = await purchaseUseCases.recordPayment(purchaseId(), input);
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		},
		onSuccess: async (payment) => {
			toast.success('Pembayaran dicatat', {
				description: `Pembayaran ${payment.paymentNumber} berhasil disimpan.`
			});
			paymentModalOpen = false;
			await invalidatePurchase();
		},
		onError: (error) => {
			toast.danger('Gagal mencatat pembayaran', {
				description: error instanceof Error ? error.message : 'Terjadi kesalahan.'
			});
		}
	}));

	const isConfirming = $derived(confirmMutation.isPending);
	const isCancelling = $derived(cancelMutation.isPending);
	const isDeleting = $derived(deleteMutation.isPending);
	const isPaying = $derived(recordPaymentMutation.isPending);

	return {
		query,
		get paymentModalOpen() {
			return paymentModalOpen;
		},
		set paymentModalOpen(val: boolean) {
			paymentModalOpen = val;
		},
		get confirmDialogOpen() {
			return confirmDialogOpen;
		},
		set confirmDialogOpen(val: boolean) {
			confirmDialogOpen = val;
		},
		get voidDialogOpen() {
			return voidDialogOpen;
		},
		set voidDialogOpen(val: boolean) {
			voidDialogOpen = val;
		},
		get deleteDialogOpen() {
			return deleteDialogOpen;
		},
		set deleteDialogOpen(val: boolean) {
			deleteDialogOpen = val;
		},
		get isConfirming() {
			return isConfirming;
		},
		get isCancelling() {
			return isCancelling;
		},
		get isDeleting() {
			return isDeleting;
		},
		get isPaying() {
			return isPaying;
		},
		confirmPurchase: () => confirmMutation.mutate(),
		cancelPurchase: (reason: string) => cancelMutation.mutate(reason),
		deletePurchase: () => deleteMutation.mutate(),
		recordPayment: (input: RecordPaymentInput) => recordPaymentMutation.mutate(input)
	};
}
