export interface BrandDto {
	id: string;
	code: string;
	name: string;
	description?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface BrandLookupDto {
	id: string;
	code: string;
	name: string;
}

export interface UpsertBrandRequestDto {
	code: string;
	name: string;
	description: string | null;
}
