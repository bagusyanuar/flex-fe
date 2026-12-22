import type { PaginationMeta } from '$lib/shared/domain/types/pagination';

export type PurchaseStatusDto = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export type PurchasePaymentStatusDto = 'UNPAID' | 'PARTIAL' | 'PAID';
export type PurchasePaymentMethodDto = 'CASH' | 'TRANSFER' | 'GIRO' | 'OTHER';

export interface PurchaseItemRequestDto {
	material_id: string;
	uom_id: string;
	qty: number;
	unit_price: number;
	discount_amount: number;
	notes?: string | null;
}

export interface CreatePurchaseRequestDto {
	supplier_id: string | null;
	supplier_name: string;
	supplier_invoice_number?: string | null;
	purchase_date: string;
	due_date?: string | null;
	discount_amount: number;
	notes?: string | null;
	auto_confirm?: boolean;
	items: PurchaseItemRequestDto[];
}

export interface RecordPaymentRequestDto {
	payment_date: string;
	amount: number;
	payment_method: PurchasePaymentMethodDto;
	reference_number?: string | null;
	notes?: string | null;
}

export interface CancelPurchaseRequestDto {
	reason: string;
}

export interface PurchaseItemDto {
	id: string;
	purchase_id: string;
	material_id: string;
	material_sku: string;
	material_name: string;
	uom_id: string;
	uom_name: string;
	base_uom_name: string;
	conversion_factor: number;
	qty: number;
	unit_price: number;
	discount_amount: number;
	subtotal: number;
	notes: string | null;
}

export interface PurchasePaymentDto {
	id: string;
	payment_number: string;
	purchase_id: string;
	payment_date: string;
	amount: number;
	currency: string;
	payment_method: PurchasePaymentMethodDto;
	reference_number: string | null;
	notes: string | null;
	created_by_name: string;
	created_at: string;
}

export interface PurchaseDto {
	id: string;
	purchase_number: string;
	supplier_id: string | null;
	supplier_name: string;
	supplier_invoice_number: string | null;
	purchase_date: string;
	due_date: string | null;
	subtotal_amount: number;
	discount_amount: number;
	total_amount: number;
	paid_amount: number;
	remaining_amount: number;
	currency: string;
	status: PurchaseStatusDto;
	payment_status: PurchasePaymentStatusDto;
	notes: string | null;
	cancellation_reason: string | null;
	created_by_name: string;
	confirmed_at: string | null;
	cancelled_at: string | null;
	created_at: string;
	updated_at: string;
	items: PurchaseItemDto[];
	payments: PurchasePaymentDto[];
}

export interface PurchaseSummaryDto {
	id: string;
	purchase_number: string;
	supplier_id: string | null;
	supplier_name: string;
	supplier_invoice_number: string | null;
	purchase_date: string;
	due_date: string | null;
	total_amount: number;
	paid_amount: number;
	remaining_amount: number;
	status: PurchaseStatusDto;
	payment_status: PurchasePaymentStatusDto;
	item_count: number;
	created_at: string;
}

export interface PurchaseListStatsDto {
	total_confirmed_amount: number;
	total_outstanding_amount: number;
	unpaid_or_partial_count: number;
	draft_count: number;
}

export interface PurchaseListDto {
	items: PurchaseSummaryDto[];
	meta: PaginationMeta;
	stats: PurchaseListStatsDto;
}
