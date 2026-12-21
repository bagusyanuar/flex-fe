import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	Uom,
	UomFormInput,
	UomListParams,
	UomListResult,
	UomLookupItem,
	UomStatus
} from '../domain/uom.entity';
import type { UomRepository } from '../domain/uom.repository';
import type { UpsertUomRequestDto } from './uom.dto';
import { mapUomDtoToEntity, mapUomLookupDtoToEntity } from './uom.mapper';
import { uomDtoSchema, uomLookupDtoSchema } from './uom.validator';

export class HttpUomRepository implements UomRepository {
	list(params: UomListParams = {}): Promise<Result<UomListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/uoms', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(uomDtoSchema), response.data);
			return {
				items: parsed.data.map(mapUomDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookup(search?: string): Promise<Result<UomLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/uoms/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(uomLookupDtoSchema), response.data);
			return dtos.map(mapUomLookupDtoToEntity);
		});
	}

	create(input: UomFormInput): Promise<Result<Uom>> {
		return safeApiCall(async () => {
			const payload: UpsertUomRequestDto = {
				code: input.code,
				name: input.name,
				description: input.description || null,
				allow_decimal: input.allowDecimal
			};
			const response = await axiosClient.post('/uoms', payload);
			const dto = parseApiResponse(uomDtoSchema, response.data);
			return mapUomDtoToEntity(dto);
		});
	}

	update(id: string, input: UomFormInput): Promise<Result<Uom>> {
		return safeApiCall(async () => {
			const payload: UpsertUomRequestDto = {
				code: input.code,
				name: input.name,
				description: input.description || null,
				allow_decimal: input.allowDecimal
			};
			const response = await axiosClient.put(`/uoms/${id}`, payload);
			const dto = parseApiResponse(uomDtoSchema, response.data);
			return mapUomDtoToEntity(dto);
		});
	}

	updateStatus(id: string, status: UomStatus): Promise<Result<Uom>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/uoms/${id}/status`, { status });
			const dto = parseApiResponse(uomDtoSchema, response.data);
			return mapUomDtoToEntity(dto);
		});
	}

	delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/uoms/${id}`);
		});
	}
}
