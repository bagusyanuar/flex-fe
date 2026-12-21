import type { Result } from '$lib/shared/domain/types/result';
import type {
	Brand,
	BrandFormInput,
	BrandListParams,
	BrandListResult,
	BrandLookupItem,
	BrandStatus
} from './brand.entity';

export interface BrandRepository {
	list(params?: BrandListParams): Promise<Result<BrandListResult>>;
	lookup(search?: string): Promise<Result<BrandLookupItem[]>>;
	create(input: BrandFormInput): Promise<Result<Brand>>;
	update(id: string, input: BrandFormInput): Promise<Result<Brand>>;
	updateStatus(id: string, status: BrandStatus): Promise<Result<Brand>>;
	delete(id: string): Promise<Result<void>>;
}
