export interface UomDto {
	id: string;
	code: string;
	name: string;
	description?: string | null;
	allow_decimal: boolean;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface UomLookupDto {
	id: string;
	code: string;
	name: string;
	allow_decimal: boolean;
}

export interface UpsertUomRequestDto {
	code: string;
	name: string;
	description: string | null;
	allow_decimal: boolean;
}
