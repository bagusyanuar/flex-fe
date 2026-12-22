import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';

const purchaseStatusSchema = z.enum(['DRAFT', 'CONFIRMED', 'CANCELLED']);
const purchasePaymentStatusSchema = z.enum(['UNPAID', 'PARTIAL', 'PAID']);
const purchasePaymentMethodSchema = z.enum(['CASH', 'TRANSFER', 'GIRO', 'OTHER']);

export const purchaseItemDtoSchema = z.object({
	id: z.string(),
	purchase_id: z.string(),
	material_id: z.string(),
	material_sku: z.string(),
	material_name: z.string(),
	uom_id: z.string(),
	uom_name: z.string(),
	base_uom_name: z.string(),
	conversion_factor: z.number(),
	qty: z.number(),
	unit_price: z.number(),
	discount_amount: z.number(),
	subtotal: z.number(),
	notes: z.string().nullable()
});

export const purchasePaymentDtoSchema = z.object({
	id: z.string(),
	payment_number: z.string(),
	purchase_id: z.string(),
	payment_date: z.string(),
	amount: z.number(),
	currency: z.string(),
	payment_method: purchasePaymentMethodSchema,
	reference_number: z.string().nullable(),
	notes: z.string().nullable(),
	created_by_name: z.string(),
	created_at: dateStringSchema
});

export const purchaseDtoSchema = z.object({
	id: z.string(),
	purchase_number: z.string(),
	supplier_id: z.string().nullable(),
	supplier_name: z.string(),
	supplier_invoice_number: z.string().nullable(),
	purchase_date: z.string(),
	due_date: z.string().nullable(),
	subtotal_amount: z.number(),
	discount_amount: z.number(),
	total_amount: z.number(),
	paid_amount: z.number(),
	remaining_amount: z.number(),
	currency: z.string(),
	status: purchaseStatusSchema,
	payment_status: purchasePaymentStatusSchema,
	notes: z.string().nullable(),
	cancellation_reason: z.string().nullable(),
	created_by_name: z.string(),
	confirmed_at: dateStringSchema.nullable(),
	cancelled_at: dateStringSchema.nullable(),
	created_at: dateStringSchema,
	updated_at: dateStringSchema,
	items: z.array(purchaseItemDtoSchema),
	payments: z.array(purchasePaymentDtoSchema)
});

export const purchaseSummaryDtoSchema = z.object({
	id: z.string(),
	purchase_number: z.string(),
	supplier_id: z.string().nullable(),
	supplier_name: z.string(),
	supplier_invoice_number: z.string().nullable(),
	purchase_date: z.string(),
	due_date: z.string().nullable(),
	total_amount: z.number(),
	paid_amount: z.number(),
	remaining_amount: z.number(),
	status: purchaseStatusSchema,
	payment_status: purchasePaymentStatusSchema,
	item_count: z.number(),
	created_at: dateStringSchema
});

export const purchaseListDtoSchema = z.object({
	items: z.array(purchaseSummaryDtoSchema),
	meta: z.object({
		page: z.number(),
		perPage: z.number(),
		totalData: z.number(),
		totalPages: z.number()
	}),
	stats: z.object({
		total_confirmed_amount: z.number(),
		total_outstanding_amount: z.number(),
		unpaid_or_partial_count: z.number(),
		draft_count: z.number()
	})
});
