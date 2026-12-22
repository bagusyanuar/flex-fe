import type {
	CancelPurchaseInput,
	Purchase,
	PurchaseFormInput,
	PurchaseItem,
	PurchaseListResult,
	PurchasePayment,
	PurchaseSummary,
	RecordPaymentInput
} from '../domain/purchase.entity';
import type {
	CancelPurchaseRequestDto,
	CreatePurchaseRequestDto,
	PurchaseDto,
	PurchaseItemDto,
	PurchaseListDto,
	PurchasePaymentDto,
	PurchaseSummaryDto,
	RecordPaymentRequestDto
} from './purchase.dto';

export function mapPurchaseItemDtoToEntity(dto: PurchaseItemDto): PurchaseItem {
	return {
		id: dto.id,
		purchaseId: dto.purchase_id,
		materialId: dto.material_id,
		materialSku: dto.material_sku,
		materialName: dto.material_name,
		uomId: dto.uom_id,
		uomName: dto.uom_name,
		baseUomName: dto.base_uom_name,
		conversionFactor: dto.conversion_factor,
		qty: dto.qty,
		unitPrice: dto.unit_price,
		discountAmount: dto.discount_amount,
		subtotal: dto.subtotal,
		notes: dto.notes
	};
}

export function mapPurchasePaymentDtoToEntity(dto: PurchasePaymentDto): PurchasePayment {
	return {
		id: dto.id,
		paymentNumber: dto.payment_number,
		purchaseId: dto.purchase_id,
		paymentDate: dto.payment_date,
		amount: dto.amount,
		currency: dto.currency,
		paymentMethod: dto.payment_method,
		referenceNumber: dto.reference_number,
		notes: dto.notes,
		createdByName: dto.created_by_name,
		createdAt: new Date(dto.created_at)
	};
}

export function mapPurchaseDtoToEntity(dto: PurchaseDto): Purchase {
	return {
		id: dto.id,
		purchaseNumber: dto.purchase_number,
		supplierId: dto.supplier_id,
		supplierName: dto.supplier_name,
		supplierInvoiceNumber: dto.supplier_invoice_number,
		purchaseDate: dto.purchase_date,
		dueDate: dto.due_date,
		subtotalAmount: dto.subtotal_amount,
		discountAmount: dto.discount_amount,
		totalAmount: dto.total_amount,
		paidAmount: dto.paid_amount,
		remainingAmount: dto.remaining_amount,
		currency: dto.currency,
		status: dto.status,
		paymentStatus: dto.payment_status,
		notes: dto.notes,
		cancellationReason: dto.cancellation_reason,
		createdByName: dto.created_by_name,
		confirmedAt: dto.confirmed_at ? new Date(dto.confirmed_at) : null,
		cancelledAt: dto.cancelled_at ? new Date(dto.cancelled_at) : null,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at),
		items: dto.items.map(mapPurchaseItemDtoToEntity),
		payments: dto.payments.map(mapPurchasePaymentDtoToEntity)
	};
}

export function mapPurchaseSummaryDtoToEntity(dto: PurchaseSummaryDto): PurchaseSummary {
	return {
		id: dto.id,
		purchaseNumber: dto.purchase_number,
		supplierId: dto.supplier_id,
		supplierName: dto.supplier_name,
		supplierInvoiceNumber: dto.supplier_invoice_number,
		purchaseDate: dto.purchase_date,
		dueDate: dto.due_date,
		totalAmount: dto.total_amount,
		paidAmount: dto.paid_amount,
		remainingAmount: dto.remaining_amount,
		status: dto.status,
		paymentStatus: dto.payment_status,
		itemCount: dto.item_count,
		createdAt: new Date(dto.created_at)
	};
}

export function mapPurchaseListDtoToEntity(dto: PurchaseListDto): PurchaseListResult {
	return {
		items: dto.items.map(mapPurchaseSummaryDtoToEntity),
		meta: dto.meta,
		stats: {
			totalConfirmedAmount: dto.stats.total_confirmed_amount,
			totalOutstandingAmount: dto.stats.total_outstanding_amount,
			unpaidOrPartialCount: dto.stats.unpaid_or_partial_count,
			draftCount: dto.stats.draft_count
		}
	};
}

export function mapPurchaseFormToRequestDto(
	input: PurchaseFormInput,
	autoConfirm = false
): CreatePurchaseRequestDto {
	return {
		supplier_id: input.supplierId || null,
		supplier_name: input.supplierName.trim(),
		supplier_invoice_number: input.supplierInvoiceNumber.trim() || null,
		purchase_date: input.purchaseDate,
		due_date: input.dueDate || null,
		discount_amount: input.discountAmount,
		notes: input.notes.trim() || null,
		auto_confirm: autoConfirm,
		items: input.items.map((item) => ({
			material_id: item.materialId,
			uom_id: item.uomId,
			qty: item.qty,
			unit_price: item.unitPrice,
			discount_amount: item.discountAmount,
			notes: item.notes.trim() || null
		}))
	};
}

export function mapRecordPaymentToRequestDto(input: RecordPaymentInput): RecordPaymentRequestDto {
	return {
		payment_date: input.paymentDate,
		amount: input.amount,
		payment_method: input.paymentMethod,
		reference_number: input.referenceNumber.trim() || null,
		notes: input.notes.trim() || null
	};
}

export function mapCancelPurchaseToRequestDto(
	input: CancelPurchaseInput
): CancelPurchaseRequestDto {
	return {
		reason: input.reason.trim()
	};
}
