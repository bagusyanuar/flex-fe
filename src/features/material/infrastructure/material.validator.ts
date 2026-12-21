import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type {
	MaterialConversionDto,
	MaterialVariantDto,
	ProductDetailDto,
	ProductLookupDto,
	ProductSummaryDto
} from './material.dto';

export const materialStatusDtoSchema = z.enum(['ACTIVE', 'INACTIVE']);

export const materialConversionDtoSchema = z.object({
	id: z.string(),
	uom_id: z.string(),
	uom_name: z.string(),
	conversion_factor: z.number(),
	sell_price: z.number().nullable().optional(),
	is_default_purchase: z.boolean(),
	is_default_sales: z.boolean()
}) satisfies z.ZodType<MaterialConversionDto>;

export const productSummaryDtoSchema = z.object({
	id: z.string(),
	name: z.string(),
	category_id: z.string(),
	category_name: z.string(),
	brand_id: z.string(),
	brand_name: z.string(),
	description: z.string().nullable().optional(),
	variant_count: z.number(),
	status: materialStatusDtoSchema,
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<ProductSummaryDto>;

export const productLookupDtoSchema = z.object({
	id: z.string(),
	name: z.string(),
	category_name: z.string(),
	brand_name: z.string()
}) satisfies z.ZodType<ProductLookupDto>;

export const materialVariantDtoSchema = z.object({
	id: z.string(),
	product_id: z.string(),
	product_name: z.string(),
	category_id: z.string(),
	category_name: z.string(),
	brand_id: z.string(),
	brand_name: z.string(),
	sku: z.string(),
	variant_name: z.string(),
	base_uom_id: z.string(),
	base_uom_name: z.string(),
	base_sell_price: z.number(),
	min_stock: z.number(),
	has_stock_or_transaction: z.boolean().optional(),
	conversions: z.array(materialConversionDtoSchema).nullable().optional(),
	status: materialStatusDtoSchema,
	created_at: dateStringSchema,
	updated_at: dateStringSchema
}) satisfies z.ZodType<MaterialVariantDto>;

export const productDetailDtoSchema = productSummaryDtoSchema.extend({
	variants: z.array(materialVariantDtoSchema)
}) satisfies z.ZodType<ProductDetailDto>;
