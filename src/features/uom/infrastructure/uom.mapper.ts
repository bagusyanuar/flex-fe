import type { Uom, UomLookupItem } from '../domain/uom.entity';
import type { UomDto, UomLookupDto } from './uom.dto';

export function mapUomDtoToEntity(dto: UomDto): Uom {
	return {
		id: dto.id,
		code: dto.code,
		name: dto.name,
		description: dto.description ?? null,
		allowDecimal: dto.allow_decimal,
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapUomLookupDtoToEntity(dto: UomLookupDto): UomLookupItem {
	return {
		id: dto.id,
		code: dto.code,
		name: dto.name,
		allowDecimal: dto.allow_decimal
	};
}
