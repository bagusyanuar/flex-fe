import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type UomStatus = 'ACTIVE' | 'INACTIVE';

export interface Uom {
	id: string;
	code: string;
	name: string;
	description: string | null;
	allowDecimal: boolean;
	status: UomStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface UomLookupItem {
	id: string;
	code: string;
	name: string;
	allowDecimal: boolean;
}

export interface UomFormInput {
	code: string;
	name: string;
	description: string;
	allowDecimal: boolean;
}

export interface UomListParams extends ListParams<'code' | 'name' | 'created_at'> {
	status?: UomStatus | 'ALL';
}

export type UomListResult = PaginatedResult<Uom>;
