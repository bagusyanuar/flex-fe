import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type CustomerStatus = 'ACTIVE' | 'INACTIVE';

export interface Customer {
	id: string;
	name: string;
	phone: string | null;
	address: string | null;
	status: CustomerStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface CustomerLookupItem {
	id: string;
	name: string;
}

export interface CustomerFormInput {
	name: string;
	phone: string;
	address: string;
}

export interface CustomerListParams extends ListParams<'name' | 'created_at'> {
	status?: CustomerStatus | 'ALL';
}

export type CustomerListResult = PaginatedResult<Customer>;
