import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type SupplierStatus = 'ACTIVE' | 'INACTIVE';

export interface Supplier {
	id: string;
	name: string;
	phone: string | null;
	address: string | null;
	status: SupplierStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface SupplierLookupItem {
	id: string;
	name: string;
}

export interface SupplierFormInput {
	name: string;
	phone: string;
	address: string;
}

export interface SupplierListParams extends ListParams<'name' | 'created_at'> {
	status?: SupplierStatus | 'ALL';
}

export type SupplierListResult = PaginatedResult<Supplier>;
