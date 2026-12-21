import type { Result } from '$lib/shared/domain/types/result';
import type {
	Category,
	CategoryFormInput,
	CategoryListParams,
	CategoryListResult,
	CategoryLookupItem,
	CategoryStatus
} from '../domain/category.entity';
import type { CategoryRepository } from '../domain/category.repository';

export const categoryKeys = {
	all: ['categories'] as const,
	lists: () => [...categoryKeys.all, 'list'] as const,
	list: (params: CategoryListParams) => [...categoryKeys.lists(), params] as const,
	lookups: () => [...categoryKeys.all, 'lookup'] as const,
	lookup: (search?: string) => [...categoryKeys.lookups(), search ?? ''] as const
};

export class CategoryUseCases {
	constructor(private readonly repository: CategoryRepository) {}

	list(params?: CategoryListParams): Promise<Result<CategoryListResult>> {
		return this.repository.list(params);
	}

	lookup(search?: string): Promise<Result<CategoryLookupItem[]>> {
		return this.repository.lookup(search);
	}

	create(input: CategoryFormInput): Promise<Result<Category>> {
		return this.repository.create({
			parentId: input.parentId.trim(),
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	update(id: string, input: CategoryFormInput): Promise<Result<Category>> {
		return this.repository.update(id, {
			parentId: input.parentId.trim(),
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	updateStatus(id: string, status: CategoryStatus): Promise<Result<Category>> {
		return this.repository.updateStatus(id, status);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}
}
