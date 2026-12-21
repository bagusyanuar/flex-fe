import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { CategoryDto, CategoryLookupDto } from './category.dto';

export const categoryDtoSchema = z.object({
	id: z.string(),
	parent_id: z.string().nullable().optional(),
	parent_name: z.string().nullable().optional(),
	code: z.string(),
	name: z.string(),
	description: z.string().nullable().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<CategoryDto>;

export const categoryLookupDtoSchema = z.object({
	id: z.string(),
	parent_id: z.string().nullable().optional(),
	code: z.string(),
	name: z.string()
}) satisfies z.ZodType<CategoryLookupDto>;
