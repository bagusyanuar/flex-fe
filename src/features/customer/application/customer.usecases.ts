import type { Result } from '$lib/shared/domain/types/result';
import type {
	Customer,
	CustomerFormInput,
	CustomerListParams,
	CustomerListResult,
	CustomerLookupItem,
	CustomerStatus
} from '../domain/customer.entity';
import type { CustomerRepository } from '../domain/customer.repository';

export const customerKeys = {
	all: ['customers'] as const,
	lists: () => [...customerKeys.all, 'list'] as const,
	list: (params: CustomerListParams) => [...customerKeys.lists(), params] as const,
	lookups: () => [...customerKeys.all, 'lookup'] as const,
	lookup: (search?: string) => [...customerKeys.lookups(), search ?? ''] as const
};

function normalizeFormInput(input: CustomerFormInput): CustomerFormInput {
	return {
		name: input.name.trim(),
		phone: input.phone.trim(),
		address: input.address.trim()
	};
}

export class CustomerUseCases {
	constructor(private readonly repository: CustomerRepository) {}

	list(params?: CustomerListParams): Promise<Result<CustomerListResult>> {
		return this.repository.list(params);
	}

	lookup(search?: string): Promise<Result<CustomerLookupItem[]>> {
		return this.repository.lookup(search);
	}

	create(input: CustomerFormInput): Promise<Result<Customer>> {
		return this.repository.create(normalizeFormInput(input));
	}

	update(id: string, input: CustomerFormInput): Promise<Result<Customer>> {
		return this.repository.update(id, normalizeFormInput(input));
	}

	updateStatus(id: string, status: CustomerStatus): Promise<Result<Customer>> {
		return this.repository.updateStatus(id, status);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}
}
