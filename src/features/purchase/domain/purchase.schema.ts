import { z } from 'zod';
import type {
	CancelPurchaseInput,
	PurchaseFormInput,
	PurchaseItemInput,
	RecordPaymentInput
} from './purchase.entity';

export const purchaseItemSchema = z.object({
	materialId: z.string().min(1, 'Material wajib dipilih'),
	uomId: z.string().min(1, 'Satuan beli wajib dipilih'),
	qty: z.number({ message: 'Qty harus berupa angka' }).gt(0, 'Qty harus lebih dari 0'),
	unitPrice: z
		.number({ message: 'Harga satuan wajib diisi' })
		.min(0, 'Harga satuan tidak boleh negatif'),
	discountAmount: z
		.number({ message: 'Diskon harus berupa angka' })
		.min(0, 'Diskon tidak boleh negatif'),
	notes: z.string().max(200, 'Catatan item maksimal 200 karakter')
}) satisfies z.ZodType<PurchaseItemInput>;

export const purchaseFormSchema = z.object({
	supplierId: z.string().nullable(),
	supplierName: z
		.string()
		.trim()
		.min(1, 'Nama supplier wajib diisi')
		.max(150, 'Nama supplier maksimal 150 karakter'),
	supplierInvoiceNumber: z.string().trim().max(100, 'Nomor faktur maksimal 100 karakter'),
	purchaseDate: z.string().min(1, 'Tanggal pembelian wajib diisi'),
	dueDate: z.string(),
	discountAmount: z
		.number({ message: 'Diskon nota harus berupa angka' })
		.min(0, 'Diskon nota tidak boleh negatif'),
	notes: z.string().max(500, 'Catatan maksimal 500 karakter'),
	items: z.array(purchaseItemSchema).min(1, 'Minimal harus ada 1 item pembelian')
}) satisfies z.ZodType<PurchaseFormInput>;

export const recordPaymentSchema = z.object({
	paymentDate: z.string().min(1, 'Tanggal pembayaran wajib diisi'),
	amount: z
		.number({ message: 'Nominal pembayaran wajib diisi' })
		.gt(0, 'Nominal pembayaran harus lebih dari 0'),
	paymentMethod: z.enum(['CASH', 'TRANSFER', 'GIRO', 'OTHER']),
	referenceNumber: z.string().trim().max(100, 'No. referensi maksimal 100 karakter'),
	notes: z.string().trim().max(300, 'Catatan maksimal 300 karakter')
}) satisfies z.ZodType<RecordPaymentInput>;

export const cancelPurchaseSchema = z.object({
	reason: z
		.string()
		.trim()
		.min(3, 'Alasan pembatalan minimal 3 karakter')
		.max(300, 'Alasan pembatalan maksimal 300 karakter')
}) satisfies z.ZodType<CancelPurchaseInput>;
