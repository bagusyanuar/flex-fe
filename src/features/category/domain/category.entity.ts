import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export interface Category {
	id: string;
	parentId: string | null;
	parentName: string | null;
	name: string;
	description: string | null;
	status: CategoryStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface CategoryLookupItem {
	id: string;
	parentId: string | null;
	name: string;
}

export interface CategoryFormInput {
	parentId: string;
	name: string;
	description: string;
}

export interface CategoryListParams extends ListParams<'name' | 'created_at'> {
	status?: CategoryStatus | 'ALL';
	parentId?: string;
}

export type CategoryListResult = PaginatedResult<Category>;
