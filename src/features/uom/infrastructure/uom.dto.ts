export interface UomDto {
	id: string;
	name: string;
	description?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface UomLookupDto {
	id: string;
	name: string;
}

export interface UpsertUomRequestDto {
	name: string;
	description: string | null;
}
