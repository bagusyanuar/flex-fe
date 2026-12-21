export interface CustomerDto {
	id: string;
	name: string;
	phone?: string | null;
	address?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface CustomerLookupDto {
	id: string;
	name: string;
}

export interface UpsertCustomerRequestDto {
	name: string;
	phone: string | null;
	address: string | null;
}
