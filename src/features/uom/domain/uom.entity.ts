import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type UomStatus = 'ACTIVE' | 'INACTIVE';

export interface Uom {
	id: string;
	name: string;
	description: string | null;
	status: UomStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface UomLookupItem {
	id: string;
	name: string;
}

export interface UomFormInput {
	name: string;
	description: string;
}

export interface UomListParams extends ListParams<'name' | 'created_at'> {
	status?: UomStatus | 'ALL';
}

export type UomListResult = PaginatedResult<Uom>;
