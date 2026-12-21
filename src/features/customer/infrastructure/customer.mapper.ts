import type { Customer, CustomerLookupItem } from '../domain/customer.entity';
import type { CustomerDto, CustomerLookupDto } from './customer.dto';

export function mapCustomerDtoToEntity(dto: CustomerDto): Customer {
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

export function mapCustomerLookupDtoToEntity(dto: CustomerLookupDto): CustomerLookupItem {
	return {
		id: dto.id,
		name: dto.name
	};
}
