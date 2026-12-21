import type { Result } from '$lib/shared/domain/types/result';
import type {
	Category,
	CategoryFormInput,
	CategoryListParams,
	CategoryListResult,
	CategoryLookupItem,
	CategoryStatus
} from './category.entity';

export interface CategoryRepository {
	list(params?: CategoryListParams): Promise<Result<CategoryListResult>>;
	lookup(search?: string): Promise<Result<CategoryLookupItem[]>>;
	create(input: CategoryFormInput): Promise<Result<Category>>;
	update(id: string, input: CategoryFormInput): Promise<Result<Category>>;
	updateStatus(id: string, status: CategoryStatus): Promise<Result<Category>>;
	delete(id: string): Promise<Result<void>>;
}
