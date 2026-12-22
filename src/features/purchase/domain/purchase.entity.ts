import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type PurchaseStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export type PurchasePaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';
export type PurchasePaymentMethod = 'CASH' | 'TRANSFER' | 'GIRO' | 'OTHER';

export interface PurchaseItem {
	id: string;
	purchaseId: string;
	materialId: string;
	materialSku: string;
	materialName: string;
	uomId: string;
	uomName: string;
	baseUomName: string;
	conversionFactor: number;
	qty: number;
	unitPrice: number;
	discountAmount: number;
	subtotal: number;
	notes: string | null;
}

export interface PurchasePayment {
	id: string;
	paymentNumber: string;
	purchaseId: string;
	paymentDate: string;
	amount: number;
	currency: string;
	paymentMethod: PurchasePaymentMethod;
	referenceNumber: string | null;
	notes: string | null;
	createdByName: string;
	createdAt: Date;
}

export interface Purchase {
	id: string;
	purchaseNumber: string;
	supplierId: string | null;
	supplierName: string;
	supplierInvoiceNumber: string | null;
	purchaseDate: string;
	dueDate: string | null;
	subtotalAmount: number;
	discountAmount: number;
	totalAmount: number;
	paidAmount: number;
	remainingAmount: number;
	currency: string;
	status: PurchaseStatus;
	paymentStatus: PurchasePaymentStatus;
	notes: string | null;
	cancellationReason: string | null;
	createdByName: string;
	confirmedAt: Date | null;
	cancelledAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
	items: PurchaseItem[];
	payments: PurchasePayment[];
}

export interface PurchaseSummary {
	id: string;
	purchaseNumber: string;
	supplierId: string | null;
	supplierName: string;
	supplierInvoiceNumber: string | null;
	purchaseDate: string;
	dueDate: string | null;
	totalAmount: number;
	paidAmount: number;
	remainingAmount: number;
	status: PurchaseStatus;
	paymentStatus: PurchasePaymentStatus;
	itemCount: number;
	createdAt: Date;
}

export interface PurchaseListStats {
	totalConfirmedAmount: number;
	totalOutstandingAmount: number;
	unpaidOrPartialCount: number;
	draftCount: number;
}

export interface PurchaseListParams extends ListParams<'purchaseDate' | 'totalAmount'> {
	status?: PurchaseStatus | 'ALL';
	paymentStatus?: PurchasePaymentStatus | 'ALL';
	supplierId?: string;
	dateFrom?: string;
	dateTo?: string;
}

export interface PurchaseListResult extends PaginatedResult<PurchaseSummary> {
	stats: PurchaseListStats;
}

export interface PurchaseItemInput {
	materialId: string;
	uomId: string;
	qty: number;
	unitPrice: number;
	discountAmount: number;
	notes: string;
}

export interface PurchaseFormInput {
	supplierId: string | null;
	supplierName: string;
	supplierInvoiceNumber: string;
	purchaseDate: string;
	dueDate: string;
	discountAmount: number;
	notes: string;
	items: PurchaseItemInput[];
}

export interface RecordPaymentInput {
	paymentDate: string;
	amount: number;
	paymentMethod: PurchasePaymentMethod;
	referenceNumber: string;
	notes: string;
}

export interface CancelPurchaseInput {
	reason: string;
}
