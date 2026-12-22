import type { Result } from '$lib/shared/domain/types/result';
import { parseApiResponse } from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	CancelPurchaseInput,
	Purchase,
	PurchaseFormInput,
	PurchaseListParams,
	PurchaseListResult,
	PurchasePayment,
	RecordPaymentInput
} from '../domain/purchase.entity';
import type { CreatePurchaseOptions, PurchaseRepository } from '../domain/purchase.repository';
import {
	mapCancelPurchaseToRequestDto,
	mapPurchaseDtoToEntity,
	mapPurchaseFormToRequestDto,
	mapPurchaseListDtoToEntity,
	mapPurchasePaymentDtoToEntity,
	mapRecordPaymentToRequestDto
} from './purchase.mapper';
import {
	purchaseDtoSchema,
	purchaseListDtoSchema,
	purchasePaymentDtoSchema
} from './purchase.validator';

export class HttpPurchaseRepository implements PurchaseRepository {
	async list(params?: PurchaseListParams): Promise<Result<PurchaseListResult>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/api/v1/purchases', {
				params: {
					page: params?.page,
					per_page: params?.perPage,
					search: params?.search,
					status: params?.status && params.status !== 'ALL' ? params.status : undefined,
					payment_status:
						params?.paymentStatus && params.paymentStatus !== 'ALL'
							? params.paymentStatus
							: undefined,
					supplier_id: params?.supplierId,
					date_from: params?.dateFrom,
					date_to: params?.dateTo
				}
			});
			const dto = parseApiResponse(purchaseListDtoSchema, response.data);
			return mapPurchaseListDtoToEntity(dto);
		});
	}

	async getById(id: string): Promise<Result<Purchase>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get(`/api/v1/purchases/${id}`);
			const dto = parseApiResponse(purchaseDtoSchema, response.data);
			return mapPurchaseDtoToEntity(dto);
		});
	}

	async create(
		input: PurchaseFormInput,
		options?: CreatePurchaseOptions
	): Promise<Result<Purchase>> {
		return safeApiCall(async () => {
			const payload = mapPurchaseFormToRequestDto(input, options?.autoConfirm ?? false);
			const response = await axiosClient.post('/api/v1/purchases', payload);
			const dto = parseApiResponse(purchaseDtoSchema, response.data);
			return mapPurchaseDtoToEntity(dto);
		});
	}

	async update(id: string, input: PurchaseFormInput): Promise<Result<Purchase>> {
		return safeApiCall(async () => {
			const payload = mapPurchaseFormToRequestDto(input, false);
			const response = await axiosClient.put(`/api/v1/purchases/${id}`, payload);
			const dto = parseApiResponse(purchaseDtoSchema, response.data);
			return mapPurchaseDtoToEntity(dto);
		});
	}

	async delete(id: string): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.delete(`/api/v1/purchases/${id}`);
		});
	}

	async confirm(id: string): Promise<Result<Purchase>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post(`/api/v1/purchases/${id}/confirm`);
			const dto = parseApiResponse(purchaseDtoSchema, response.data);
			return mapPurchaseDtoToEntity(dto);
		});
	}

	async cancel(id: string, input: CancelPurchaseInput): Promise<Result<Purchase>> {
		return safeApiCall(async () => {
			const payload = mapCancelPurchaseToRequestDto(input);
			const response = await axiosClient.post(`/api/v1/purchases/${id}/cancel`, payload);
			const dto = parseApiResponse(purchaseDtoSchema, response.data);
			return mapPurchaseDtoToEntity(dto);
		});
	}

	async recordPayment(id: string, input: RecordPaymentInput): Promise<Result<PurchasePayment>> {
		return safeApiCall(async () => {
			const payload = mapRecordPaymentToRequestDto(input);
			const response = await axiosClient.post(`/api/v1/purchases/${id}/payments`, payload);
			const dto = parseApiResponse(purchasePaymentDtoSchema, response.data);
			return mapPurchasePaymentDtoToEntity(dto);
		});
	}
}
