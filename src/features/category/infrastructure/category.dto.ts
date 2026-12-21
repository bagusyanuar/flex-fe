export interface CategoryDto {
	id: string;
	parent_id?: string | null;
	parent_name?: string | null;
	name: string;
	description?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface CategoryLookupDto {
	id: string;
	parent_id?: string | null;
	name: string;
}

export interface UpsertCategoryRequestDto {
	parent_id: string | null;
	name: string;
	description: string | null;
}
