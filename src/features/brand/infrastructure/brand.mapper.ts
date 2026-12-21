import type { Brand, BrandLookupItem } from '../domain/brand.entity';
import type { BrandDto, BrandLookupDto } from './brand.dto';

export function mapBrandDtoToEntity(dto: BrandDto): Brand {
	return {
		id: dto.id,
		code: dto.code,
		name: dto.name,
		description: dto.description ?? null,
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapBrandLookupDtoToEntity(dto: BrandLookupDto): BrandLookupItem {
	return {
		id: dto.id,
		code: dto.code,
		name: dto.name
	};
}
