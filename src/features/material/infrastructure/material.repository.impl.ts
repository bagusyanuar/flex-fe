import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	MaterialConversion,
	MaterialConversionInput,
	MaterialListParams,
	MaterialListResult,
	MaterialStatus,
	MaterialVariant,
	MaterialVariantFormInput,
	ProductDetail,
	ProductFormInput,
	ProductListParams,
	ProductListResult,
	ProductLookupItem,
	ProductSummary,
	ProductUpdateInput
} from '../domain/material.entity';
import type { MaterialRepository } from '../domain/material.repository';
import {
	mapMaterialConversionDtoToEntity,
	mapMaterialConversionInputToDto,
	mapMaterialVariantDtoToEntity,
	mapMaterialVariantFormInputToDto,
	mapProductDetailDtoToEntity,
	mapProductFormInputToDto,
	mapProductLookupDtoToEntity,
	mapProductSummaryDtoToEntity,
	mapProductUpdateInputToDto
} from './material.mapper';
import {
	materialConversionDtoSchema,
	materialVariantDtoSchema,
	productDetailDtoSchema,
	productLookupDtoSchema,
	productSummaryDtoSchema
} from './material.validator';

export class HttpMaterialRepository implements MaterialRepository {
	listProducts(params: ProductListParams = {}): Promise<Result<ProductListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/products', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined,
					category_id: params.categoryId || undefined,
					brand_id: params.brandId || undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(productSummaryDtoSchema), response.data);
			return {
				items: parsed.data.map(mapProductSummaryDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookupProducts(search?: string): Promise<Result<ProductLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/products/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(productLookupDtoSchema), response.data);
			return dtos.map(mapProductLookupDtoToEntity);
		});
	}

	getProduct(id: string): Promise<Result<ProductDetail>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get(`/products/${id}`);
			return mapProductDetailDtoToEntity(parseApiResponse(productDetailDtoSchema, response.data));
		});
	}

	createProduct(input: ProductFormInput): Promise<Result<ProductDetail>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post('/products', mapProductFormInputToDto(input));
			return mapProductDetailDtoToEntity(parseApiResponse(productDetailDtoSchema, response.data));
		});
	}

	updateProduct(id: string, input: ProductUpdateInput): Promise<Result<ProductSummary>> {
		return safeApiCall(async () => {
			const response = await axiosClient.put(`/products/${id}`, mapProductUpdateInputToDto(input));
			return mapProductSummaryDtoToEntity(parseApiResponse(productSummaryDtoSchema, response.data));
		});
	}

	updateProductStatus(id: string, status: MaterialStatus): Promise<Result<ProductSummary>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/products/${id}/status`, { status });
			return mapProductSummaryDtoToEntity(parseApiResponse(productSummaryDtoSchema, response.data));
		});
	}

	deleteProduct(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/products/${id}`);
		});
	}

	listMaterials(params: MaterialListParams = {}): Promise<Result<MaterialListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/materials', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined,
					category_id: params.categoryId || undefined,
					brand_id: params.brandId || undefined,
					product_id: params.productId || undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(materialVariantDtoSchema), response.data);
			return {
				items: parsed.data.map(mapMaterialVariantDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	getMaterial(id: string): Promise<Result<MaterialVariant>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get(`/materials/${id}`);
			return mapMaterialVariantDtoToEntity(
				parseApiResponse(materialVariantDtoSchema, response.data)
			);
		});
	}

	createMaterial(input: MaterialVariantFormInput): Promise<Result<MaterialVariant>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post(
				'/materials',
				mapMaterialVariantFormInputToDto(input)
			);
			const created = mapMaterialVariantDtoToEntity(
				parseApiResponse(materialVariantDtoSchema, response.data)
			);
			if (input.conversions.length > 0) {
				await axiosClient.put(`/materials/${created.id}/conversions`, {
					conversions: input.conversions.map(mapMaterialConversionInputToDto)
				});
				const refreshed = await axiosClient.get(`/materials/${created.id}`);
				return mapMaterialVariantDtoToEntity(
					parseApiResponse(materialVariantDtoSchema, refreshed.data)
				);
			}
			return created;
		});
	}

	updateMaterial(id: string, input: MaterialVariantFormInput): Promise<Result<MaterialVariant>> {
		return safeApiCall(async () => {
			await axiosClient.put(`/materials/${id}`, mapMaterialVariantFormInputToDto(input));
			await axiosClient.put(`/materials/${id}/conversions`, {
				conversions: input.conversions.map(mapMaterialConversionInputToDto)
			});
			const refreshed = await axiosClient.get(`/materials/${id}`);
			return mapMaterialVariantDtoToEntity(
				parseApiResponse(materialVariantDtoSchema, refreshed.data)
			);
		});
	}

	updateMaterialStatus(id: string, status: MaterialStatus): Promise<Result<MaterialVariant>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/materials/${id}/status`, { status });
			return mapMaterialVariantDtoToEntity(
				parseApiResponse(materialVariantDtoSchema, response.data)
			);
		});
	}

	deleteMaterial(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/materials/${id}`);
		});
	}

	updateMaterialConversions(
		id: string,
		conversions: MaterialConversionInput[]
	): Promise<Result<MaterialConversion[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.put(`/materials/${id}/conversions`, {
				conversions: conversions.map(mapMaterialConversionInputToDto)
			});
			const dtos = parseApiResponse(z.array(materialConversionDtoSchema), response.data);
			return dtos.map(mapMaterialConversionDtoToEntity);
		});
	}
}

export const httpMaterialRepository = new HttpMaterialRepository();
