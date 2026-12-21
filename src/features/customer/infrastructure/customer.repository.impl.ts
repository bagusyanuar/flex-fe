import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import {
	parseApiResponse,
	parseApiResponseWithMeta
} from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	Customer,
	CustomerFormInput,
	CustomerListParams,
	CustomerListResult,
	CustomerLookupItem,
	CustomerStatus
} from '../domain/customer.entity';
import type { CustomerRepository } from '../domain/customer.repository';
import type { UpsertCustomerRequestDto } from './customer.dto';
import { mapCustomerDtoToEntity, mapCustomerLookupDtoToEntity } from './customer.mapper';
import { customerDtoSchema, customerLookupDtoSchema } from './customer.validator';

function toUpsertPayload(input: CustomerFormInput): UpsertCustomerRequestDto {
	return {
		name: input.name,
		phone: input.phone || null,
		address: input.address || null
	};
}

export class HttpCustomerRepository implements CustomerRepository {
	list(params: CustomerListParams = {}): Promise<Result<CustomerListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/customers', {
				params: {
					page: params.page ?? 1,
					per_page: params.perPage ?? 10,
					search: params.search || undefined,
					status: params.status && params.status !== 'ALL' ? params.status : undefined
				}
			});
			const parsed = parseApiResponseWithMeta(z.array(customerDtoSchema), response.data);
			return {
				items: parsed.data.map(mapCustomerDtoToEntity),
				meta: parsed.meta ?? {
					page: params.page ?? 1,
					perPage: params.perPage ?? 10,
					totalData: parsed.data.length,
					totalPages: parsed.data.length > 0 ? 1 : 0
				}
			};
		});
	}

	lookup(search?: string): Promise<Result<CustomerLookupItem[]>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/customers/lookup', {
				params: { search: search || undefined, per_page: 100 }
			});
			const dtos = parseApiResponse(z.array(customerLookupDtoSchema), response.data);
			return dtos.map(mapCustomerLookupDtoToEntity);
		});
	}

	create(input: CustomerFormInput): Promise<Result<Customer>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post('/customers', toUpsertPayload(input));
			const dto = parseApiResponse(customerDtoSchema, response.data);
			return mapCustomerDtoToEntity(dto);
		});
	}

	update(id: string, input: CustomerFormInput): Promise<Result<Customer>> {
		return safeApiCall(async () => {
			const response = await axiosClient.put(`/customers/${id}`, toUpsertPayload(input));
			const dto = parseApiResponse(customerDtoSchema, response.data);
			return mapCustomerDtoToEntity(dto);
		});
	}

	updateStatus(id: string, status: CustomerStatus): Promise<Result<Customer>> {
		return safeApiCall(async () => {
			const response = await axiosClient.patch(`/customers/${id}/status`, { status });
			const dto = parseApiResponse(customerDtoSchema, response.data);
			return mapCustomerDtoToEntity(dto);
		});
	}

	delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/customers/${id}`);
		});
	}
}
