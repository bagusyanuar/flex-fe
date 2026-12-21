import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { SupplierDto, SupplierLookupDto } from './supplier.dto';

export const supplierDtoSchema = z.object({
	id: z.string(),
	name: z.string(),
	phone: z.string().nullable().optional(),
	address: z.string().nullable().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<SupplierDto>;

export const supplierLookupDtoSchema = z.object({
	id: z.string(),
	name: z.string()
}) satisfies z.ZodType<SupplierLookupDto>;
