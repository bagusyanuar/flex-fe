import type { Result } from '$lib/shared/domain/types/result';
import type {
	Uom,
	UomFormInput,
	UomListParams,
	UomListResult,
	UomLookupItem,
	UomStatus
} from '../domain/uom.entity';
import type { UomRepository } from '../domain/uom.repository';

export const uomKeys = {
	all: ['uoms'] as const,
	lists: () => [...uomKeys.all, 'list'] as const,
	list: (params: UomListParams) => [...uomKeys.lists(), params] as const,
	lookups: () => [...uomKeys.all, 'lookup'] as const,
	lookup: (search?: string) => [...uomKeys.lookups(), search ?? ''] as const
};

export class UomUseCases {
	constructor(private readonly repository: UomRepository) {}

	list(params?: UomListParams): Promise<Result<UomListResult>> {
		return this.repository.list(params);
	}

	lookup(search?: string): Promise<Result<UomLookupItem[]>> {
		return this.repository.lookup(search);
	}

	create(input: UomFormInput): Promise<Result<Uom>> {
		return this.repository.create({
			...input,
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	update(id: string, input: UomFormInput): Promise<Result<Uom>> {
		return this.repository.update(id, {
			...input,
			code: input.code.trim().toUpperCase(),
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	updateStatus(id: string, status: UomStatus): Promise<Result<Uom>> {
		return this.repository.updateStatus(id, status);
	}

	delete(id: string): Promise<Result<void>> {
		return this.repository.delete(id);
	}
}
