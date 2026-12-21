import type { Result } from '$lib/shared/domain/types/result';
import type {
	Uom,
	UomFormInput,
	UomListParams,
	UomListResult,
	UomLookupItem,
	UomStatus
} from './uom.entity';

export interface UomRepository {
	list(params?: UomListParams): Promise<Result<UomListResult>>;
	lookup(search?: string): Promise<Result<UomLookupItem[]>>;
	create(input: UomFormInput): Promise<Result<Uom>>;
	update(id: string, input: UomFormInput): Promise<Result<Uom>>;
	updateStatus(id: string, status: UomStatus): Promise<Result<Uom>>;
	delete(id: string): Promise<Result<void>>;
}
