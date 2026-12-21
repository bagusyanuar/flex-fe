import type { Result } from '$lib/shared/domain/types/result';
import type {
	Brand,
	BrandFormInput,
	BrandListParams,
	BrandListResult,
	BrandLookupItem,
	BrandStatus
} from '../domain/brand.entity';
import type { BrandRepository } from '../domain/brand.repository';

export const brandKeys = {
	all: ['brands'] as const,
	lists: () => [...brandKeys.all, 'list'] as const,
	list: (params: BrandListParams) => [...brandKeys.lists(), params] as const,
	lookups: () => [...brandKeys.all, 'lookup'] as const,
	lookup: (search?: string) => [...brandKeys.lookups(), search ?? ''] as const
};

export class BrandUseCases {
	constructor(private readonly repository: BrandRepository) {}

	list(params?: BrandListParams): Promise<Result<BrandListResult>> {
		return this.repository.list(params);
	}

	lookup(search?: string): Promise<Result<BrandLookupItem[]>> {
		return this.repository.lookup(search);
	}

	create(input: BrandFormInput): Promise<Result<Brand>> {
		return this.repository.create({
			...input,
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	update(id: string, input: BrandFormInput): Promise<Result<Brand>> {
		return this.repository.update(id, {
			...input,
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	updateStatus(id: string, status: BrandStatus): Promise<Result<Brand>> {
		return this.repository.updateStatus(id, status);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}
}
