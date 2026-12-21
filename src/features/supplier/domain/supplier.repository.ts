import type { Result } from '$lib/shared/domain/types/result';
import type {
	Supplier,
	SupplierFormInput,
	SupplierListParams,
	SupplierListResult,
	SupplierLookupItem,
	SupplierStatus
} from './supplier.entity';

export interface SupplierRepository {
	list(params?: SupplierListParams): Promise<Result<SupplierListResult>>;
	lookup(search?: string): Promise<Result<SupplierLookupItem[]>>;
	create(input: SupplierFormInput): Promise<Result<Supplier>>;
	update(id: string, input: SupplierFormInput): Promise<Result<Supplier>>;
	updateStatus(id: string, status: SupplierStatus): Promise<Result<Supplier>>;
	delete(id: string): Promise<Result<void>>;
}
