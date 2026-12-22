import type { Result } from '$lib/shared/domain/types/result';
import type {
	CancelPurchaseInput,
	Purchase,
	PurchaseFormInput,
	PurchaseListParams,
	PurchaseListResult,
	PurchasePayment,
	RecordPaymentInput
} from '../domain/purchase.entity';
import type { CreatePurchaseOptions, PurchaseRepository } from '../domain/purchase.repository';

export const purchaseKeys = {
	all: ['purchases'] as const,
	lists: () => [...purchaseKeys.all, 'list'] as const,
	list: (params: PurchaseListParams) => [...purchaseKeys.lists(), params] as const,
	details: () => [...purchaseKeys.all, 'detail'] as const,
	detail: (id: string) => [...purchaseKeys.details(), id] as const
};

export class PurchaseUseCases {
	constructor(private readonly repository: PurchaseRepository) {}

	list(params?: PurchaseListParams): Promise<Result<PurchaseListResult>> {
		return this.repository.list(params);
	}

	getById(id: string): Promise<Result<Purchase>> {
		return this.repository.getById(id);
	}

	create(input: PurchaseFormInput, options?: CreatePurchaseOptions): Promise<Result<Purchase>> {
		return this.repository.create(input, options);
	}

	update(id: string, input: PurchaseFormInput): Promise<Result<Purchase>> {
		return this.repository.update(id, input);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}

	confirm(id: string): Promise<Result<Purchase>> {
		return this.repository.confirm(id);
	}

	cancel(id: string, input: CancelPurchaseInput): Promise<Result<Purchase>> {
		return this.repository.cancel(id, input);
	}

	recordPayment(id: string, input: RecordPaymentInput): Promise<Result<PurchasePayment>> {
		return this.repository.recordPayment(id, input);
	}
}
