import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { UomDto, UomLookupDto } from './uom.dto';

export const uomDtoSchema = z.object({
	id: z.string(),
	name: z.string(),
	description: z.string().nullable().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<UomDto>;

export const uomLookupDtoSchema = z.object({
	id: z.string(),
	name: z.string()
}) satisfies z.ZodType<UomLookupDto>;
