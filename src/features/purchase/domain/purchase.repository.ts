import type { Result } from '$lib/shared/domain/types/result';
import type {
	CancelPurchaseInput,
	Purchase,
	PurchaseFormInput,
	PurchaseListParams,
	PurchaseListResult,
	PurchasePayment,
	RecordPaymentInput
} from './purchase.entity';

export interface CreatePurchaseOptions {
	autoConfirm?: boolean;
}

export interface PurchaseRepository {
	list(params?: PurchaseListParams): Promise<Result<PurchaseListResult>>;
	getById(id: string): Promise<Result<Purchase>>;
	create(input: PurchaseFormInput, options?: CreatePurchaseOptions): Promise<Result<Purchase>>;
	update(id: string, input: PurchaseFormInput): Promise<Result<Purchase>>;
	delete(id: string): Promise<Result<void>>;
	confirm(id: string): Promise<Result<Purchase>>;
	cancel(id: string, input: CancelPurchaseInput): Promise<Result<Purchase>>;
	recordPayment(id: string, input: RecordPaymentInput): Promise<Result<PurchasePayment>>;
}
