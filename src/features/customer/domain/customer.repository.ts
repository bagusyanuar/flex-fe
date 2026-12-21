import type { Result } from '$lib/shared/domain/types/result';
import type {
	Customer,
	CustomerFormInput,
	CustomerListParams,
	CustomerListResult,
	CustomerLookupItem,
	CustomerStatus
} from './customer.entity';

export interface CustomerRepository {
	list(params?: CustomerListParams): Promise<Result<CustomerListResult>>;
	lookup(search?: string): Promise<Result<CustomerLookupItem[]>>;
	create(input: CustomerFormInput): Promise<Result<Customer>>;
	update(id: string, input: CustomerFormInput): Promise<Result<Customer>>;
	updateStatus(id: string, status: CustomerStatus): Promise<Result<Customer>>;
	delete(id: string): Promise<Result<void>>;
}
