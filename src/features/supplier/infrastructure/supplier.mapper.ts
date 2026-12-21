import type { Supplier, SupplierLookupItem } from '../domain/supplier.entity';
import type { SupplierDto, SupplierLookupDto } from './supplier.dto';

export function mapSupplierDtoToEntity(dto: SupplierDto): Supplier {
	return {
		id: dto.id,
		name: dto.name,
		phone: dto.phone ?? null,
		address: dto.address ?? null,
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapSupplierLookupDtoToEntity(dto: SupplierLookupDto): SupplierLookupItem {
	return {
		id: dto.id,
		name: dto.name
	};
}
