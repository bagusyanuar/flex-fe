export interface SupplierDto {
	id: string;
	name: string;
	phone?: string | null;
	address?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	created_at: string;
	updated_at: string;
}

export interface SupplierLookupDto {
	id: string;
	name: string;
}

export interface UpsertSupplierRequestDto {
	name: string;
	phone: string | null;
	address: string | null;
}
