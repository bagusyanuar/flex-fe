import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	Supplier,
	SupplierFormInput,
	SupplierListParams,
	SupplierListResult,
	SupplierLookupItem,
	SupplierStatus
} from '../domain/supplier.entity';
import type { SupplierRepository } from '../domain/supplier.repository';
import type { UpsertSupplierRequestDto } from './supplier.dto';
import { mapSupplierDtoToEntity, mapSupplierLookupDtoToEntity } from './supplier.mapper';
import { supplierDtoSchema, supplierLookupDtoSchema } from './supplier.validator';

function toUpsertPayload(input: SupplierFormInput): UpsertSupplierRequestDto {
	return {
		name: input.name,
		phone: input.phone || null,
		address: input.address || null
	};
}

export class HttpSupplierRepository implements SupplierRepository {
	list(params: SupplierListParams = {}): Promise<Result<SupplierListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/suppliers', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(supplierDtoSchema), response.data);
			return {
				items: parsed.data.map(mapSupplierDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookup(search?: string): Promise<Result<SupplierLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/suppliers/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(supplierLookupDtoSchema), response.data);
			return dtos.map(mapSupplierLookupDtoToEntity);
		});
	}

	create(input: SupplierFormInput): Promise<Result<Supplier>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post('/suppliers', toUpsertPayload(input));
			const dto = parseApiResponse(supplierDtoSchema, response.data);
			return mapSupplierDtoToEntity(dto);
		});
	}

	update(id: string, input: SupplierFormInput): Promise<Result<Supplier>> {
		return safeApiCall(async () => {
			const response = await axiosClient.put(`/suppliers/${id}`, toUpsertPayload(input));
			const dto = parseApiResponse(supplierDtoSchema, response.data);
			return mapSupplierDtoToEntity(dto);
		});
	}

	updateStatus(id: string, status: SupplierStatus): Promise<Result<Supplier>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/suppliers/${id}/status`, { status });
			const dto = parseApiResponse(supplierDtoSchema, response.data);
			return mapSupplierDtoToEntity(dto);
		});
	}

	delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/suppliers/${id}`);
		});
	}
}
