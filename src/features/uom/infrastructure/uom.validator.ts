import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { UomDto, UomLookupDto } from './uom.dto';

export const uomDtoSchema = z.object({
	id: z.string(),
	code: z.string(),
	name: z.string(),
	description: z.string().nullable().optional(),
	allow_decimal: z.boolean(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<UomDto>;

export const uomLookupDtoSchema = z.object({
	id: z.string(),
	code: z.string(),
	name: z.string(),
	allow_decimal: z.boolean()
}) satisfies z.ZodType<UomLookupDto>;
