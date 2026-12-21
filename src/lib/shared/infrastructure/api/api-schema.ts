import { z } from 'zod';
import { AppError } from '$lib/shared/domain/types/result';
import type { PaginationMeta } from '$lib/shared/domain/types/pagination';

export const dateStringSchema = z
	.string()
	.refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Format tanggal tidak valid' });

export const paginationMetaDtoSchema = z.object({
	page: z.number(),
	per_page: z.number(),
	total_data: z.number(),
	total_pages: z.number()
});

export const apiMetaDtoSchema = z.object({
	pagination: paginationMetaDtoSchema.nullable().optional(),
	summary: z.record(z.string(), z.unknown()).nullable().optional()
});

export const apiEnvelopeSchema = z.object({
	success: z.boolean().optional(),
	message: z.string().nullable().optional(),
	data: z.unknown(),
	meta: apiMetaDtoSchema.nullable().optional()
});

export interface ParsedApiResponse<T> {
	data: T;
	meta: PaginationMeta | null;
}

export function parseApiResponseWithMeta<T>(
	schema: z.ZodType<T>,
	raw: unknown
): ParsedApiResponse<T> {
	const envelopeResult = apiEnvelopeSchema.safeParse(raw);
	if (!envelopeResult.success) {
		throw new AppError('Format respons server tidak valid', 'INVALID_RESPONSE');
	}

	const payloadResult = schema.safeParse(envelopeResult.data.data);
	if (!payloadResult.success) {
		throw new AppError('Data respons server tidak sesuai kontrak', 'INVALID_RESPONSE');
	}

	const rawPagination = envelopeResult.data.meta?.pagination;
	const meta: PaginationMeta | null = rawPagination
		? {
				page: rawPagination.page,
				perPage: rawPagination.per_page,
				totalData: rawPagination.total_data,
				totalPages: rawPagination.total_pages
			}
		: null;

	return {
		data: payloadResult.data,
		meta
	};
}

export function parseApiResponse<T>(schema: z.ZodType<T>, raw: unknown): T {
	return parseApiResponseWithMeta(schema, raw).data;
}
