import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	Brand,
	BrandFormInput,
	BrandListParams,
	BrandListResult,
	BrandLookupItem,
	BrandStatus
} from '../domain/brand.entity';
import type { BrandRepository } from '../domain/brand.repository';
import type { UpsertBrandRequestDto } from './brand.dto';
import { mapBrandDtoToEntity, mapBrandLookupDtoToEntity } from './brand.mapper';
import { brandDtoSchema, brandLookupDtoSchema } from './brand.validator';

export class HttpBrandRepository implements BrandRepository {
	list(params: BrandListParams = {}): Promise<Result<BrandListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/brands', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(brandDtoSchema), response.data);
			return {
				items: parsed.data.map(mapBrandDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookup(search?: string): Promise<Result<BrandLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/brands/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(brandLookupDtoSchema), response.data);
			return dtos.map(mapBrandLookupDtoToEntity);
		});
	}

	create(input: BrandFormInput): Promise<Result<Brand>> {
		return safeApiCall(async () => {
			const payload: UpsertBrandRequestDto = {
				code: input.code,
				name: input.name,
				description: input.description || null
			};
			const response = await axiosClient.post('/brands', payload);
			const dto = parseApiResponse(brandDtoSchema, response.data);
			return mapBrandDtoToEntity(dto);
		});
	}

	update(id: string, input: BrandFormInput): Promise<Result<Brand>> {
		return safeApiCall(async () => {
			const payload: UpsertBrandRequestDto = {
				code: input.code,
				name: input.name,
				description: input.description || null
			};
			const response = await axiosClient.put(`/brands/${id}`, payload);
			const dto = parseApiResponse(brandDtoSchema, response.data);
			return mapBrandDtoToEntity(dto);
		});
	}

	updateStatus(id: string, status: BrandStatus): Promise<Result<Brand>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/brands/${id}/status`, { status });
			const dto = parseApiResponse(brandDtoSchema, response.data);
			return mapBrandDtoToEntity(dto);
		});
	}

	delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/brands/${id}`);
		});
	}
}
