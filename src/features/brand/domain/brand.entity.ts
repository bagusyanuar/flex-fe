import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type BrandStatus = 'ACTIVE' | 'INACTIVE';

export interface Brand {
	id: string;
	code: string;
	name: string;
	description: string | null;
	status: BrandStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface BrandLookupItem {
	id: string;
	code: string;
	name: string;
}

export interface BrandFormInput {
	code: string;
	name: string;
	description: string;
}

export interface BrandListParams extends ListParams<'code' | 'name' | 'created_at'> {
	status?: BrandStatus | 'ALL';
}

export type BrandListResult = PaginatedResult<Brand>;
