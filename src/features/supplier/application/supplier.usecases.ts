import type { Result } from '$lib/shared/domain/types/result';
import type {
	Supplier,
	SupplierFormInput,
	SupplierListParams,
	SupplierListResult,
	SupplierLookupItem,
	SupplierStatus
} from '../domain/supplier.entity';
import type { SupplierRepository } from '../domain/supplier.repository';

export const supplierKeys = {
	all: ['suppliers'] as const,
	lists: () => [...supplierKeys.all, 'list'] as const,
	list: (params: SupplierListParams) => [...supplierKeys.lists(), params] as const,
	lookups: () => [...supplierKeys.all, 'lookup'] as const,
	lookup: (search?: string) => [...supplierKeys.lookups(), search ?? ''] as const
};

function normalizeFormInput(input: SupplierFormInput): SupplierFormInput {
	return {
		name: input.name.trim(),
		phone: input.phone.trim(),
		address: input.address.trim()
	};
}

export class SupplierUseCases {
	constructor(private readonly repository: SupplierRepository) {}

	list(params?: SupplierListParams): Promise<Result<SupplierListResult>> {
		return this.repository.list(params);
	}

	lookup(search?: string): Promise<Result<SupplierLookupItem[]>> {
		return this.repository.lookup(search);
	}

	create(input: SupplierFormInput): Promise<Result<Supplier>> {
		return this.repository.create(normalizeFormInput(input));
	}

	update(id: string, input: SupplierFormInput): Promise<Result<Supplier>> {
		return this.repository.update(id, normalizeFormInput(input));
	}

	updateStatus(id: string, status: SupplierStatus): Promise<Result<Supplier>> {
		return this.repository.updateStatus(id, status);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}
}
