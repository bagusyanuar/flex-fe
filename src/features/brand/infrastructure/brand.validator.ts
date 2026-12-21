import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { BrandDto, BrandLookupDto } from './brand.dto';

export const brandDtoSchema = z.object({
	id: z.string(),
	code: z.string(),
	name: z.string(),
	description: z.string().nullable().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<BrandDto>;

export const brandLookupDtoSchema = z.object({
	id: z.string(),
	code: z.string(),
	name: z.string()
}) satisfies z.ZodType<BrandLookupDto>;
