export interface BrandDto {
	id: string;
	name: string;
	description?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface BrandLookupDto {
	id: string;
	name: string;
}

export interface UpsertBrandRequestDto {
	name: string;
	description: string | null;
}
