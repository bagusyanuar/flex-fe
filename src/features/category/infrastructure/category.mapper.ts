import type { Category, CategoryLookupItem } from '../domain/category.entity';
import type { CategoryDto, CategoryLookupDto } from './category.dto';

export function mapCategoryDtoToEntity(dto: CategoryDto): Category {
	return {
		id: dto.id,
		parentId: dto.parent_id ?? null,
		parentName: dto.parent_name ?? null,
		code: dto.code,
		name: dto.name,
		description: dto.description ?? null,
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapCategoryLookupDtoToEntity(dto: CategoryLookupDto): CategoryLookupItem {
	return {
		id: dto.id,
		parentId: dto.parent_id ?? null,
		code: dto.code,
		name: dto.name
	};
}
