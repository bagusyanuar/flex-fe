import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	Category,
	CategoryFormInput,
	CategoryListParams,
	CategoryListResult,
	CategoryLookupItem,
	CategoryStatus
} from '../domain/category.entity';
import type { CategoryRepository } from '../domain/category.repository';
import type { UpsertCategoryRequestDto } from './category.dto';
import { mapCategoryDtoToEntity, mapCategoryLookupDtoToEntity } from './category.mapper';
import { categoryDtoSchema, categoryLookupDtoSchema } from './category.validator';

export class HttpCategoryRepository implements CategoryRepository {
	list(params: CategoryListParams = {}): Promise<Result<CategoryListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/categories', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined,
					parent_id: params.parentId || undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(categoryDtoSchema), response.data);
			return {
				items: parsed.data.map(mapCategoryDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookup(search?: string): Promise<Result<CategoryLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/categories/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(categoryLookupDtoSchema), response.data);
			return dtos.map(mapCategoryLookupDtoToEntity);
		});
	}

	create(input: CategoryFormInput): Promise<Result<Category>> {
		return safeApiCall(async () => {
			const payload: UpsertCategoryRequestDto = {
				parent_id: input.parentId || null,
				code: input.code,
				name: input.name,
				description: input.description || null
			};
			const response = await axiosClient.post('/categories', payload);
			const dto = parseApiResponse(categoryDtoSchema, response.data);
			return mapCategoryDtoToEntity(dto);
		});
	}

	update(id: string, input: CategoryFormInput): Promise<Result<Category>> {
		return safeApiCall(async () => {
			const payload: UpsertCategoryRequestDto = {
				parent_id: input.parentId || null,
				code: input.code,
				name: input.name,
				description: input.description || null
			};
			const response = await axiosClient.put(`/categories/${id}`, payload);
			const dto = parseApiResponse(categoryDtoSchema, response.data);
			return mapCategoryDtoToEntity(dto);
		});
	}

	updateStatus(id: string, status: CategoryStatus): Promise<Result<Category>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/categories/${id}/status`, { status });
			const dto = parseApiResponse(categoryDtoSchema, response.data);
			return mapCategoryDtoToEntity(dto);
		});
	}

	delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/categories/${id}`);
		});
	}
}
