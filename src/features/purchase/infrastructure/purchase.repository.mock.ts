import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import { materialRepository } from '../../material/infrastructure/material.container';
import type {
	CancelPurchaseInput,
	Purchase,
	PurchaseFormInput,
	PurchaseItem,
	PurchaseListParams,
	PurchaseListResult,
	PurchasePayment,
	PurchasePaymentStatus,
	PurchaseSummary,
	RecordPaymentInput
} from '../domain/purchase.entity';
import type { CreatePurchaseOptions, PurchaseRepository } from '../domain/purchase.repository';

const MOCK_DELAY_MS = 220;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const INITIAL_PURCHASES: Purchase[] = [
	{
		id: '80000000-0000-4000-8000-000000000001',
		purchaseNumber: 'PUR-202612-0001',
		supplierId: '30000000-0000-4000-8000-000000000001',
		supplierName: 'PT Surya Media Grafika',
		supplierInvoiceNumber: 'INV/SMG/2026/1208',
		purchaseDate: '2026-12-10',
		dueDate: '2026-12-24',
		subtotalAmount: 19_200_000,
		discountAmount: 200_000,
		totalAmount: 19_000_000,
		paidAmount: 19_000_000,
		remainingAmount: 0,
		currency: 'IDR',
		status: 'CONFIRMED',
		paymentStatus: 'PAID',
		notes: 'Pengiriman gelombang 1 untuk stok akhir tahun',
		cancellationReason: null,
		createdByName: 'Andi Pratama',
		confirmedAt: new Date('2026-12-10T09:30:00Z'),
		cancelledAt: null,
		createdAt: new Date('2026-12-10T09:15:00Z'),
		updatedAt: new Date('2026-12-12T14:00:00Z'),
		items: [
			{
				id: '81000000-0000-4000-8000-000000000001',
				purchaseId: '80000000-0000-4000-8000-000000000001',
				materialId: '50000000-0000-4000-8000-000000000001',
				materialSku: 'FLX-280-320',
				materialName: 'Flexi Frontlit 280gsm — 3.2m x 70m',
				uomId: '10000000-0000-4000-8000-000000000001',
				uomName: 'Roll',
				baseUomName: 'Roll',
				conversionFactor: 1,
				qty: 10,
				unitPrice: 1_250_000,
				discountAmount: 0,
				subtotal: 12_500_000,
				notes: null
			},
			{
				id: '81000000-0000-4000-8000-000000000002',
				purchaseId: '80000000-0000-4000-8000-000000000001',
				materialId: '50000000-0000-4000-8000-000000000002',
				materialSku: 'FLX-340-320',
				materialName: 'Flexi Korea 340gsm — 3.2m x 50m',
				uomId: '10000000-0000-4000-8000-000000000001',
				uomName: 'Roll',
				baseUomName: 'Roll',
				conversionFactor: 1,
				qty: 4,
				unitPrice: 1_700_000,
				discountAmount: 100_000,
				subtotal: 6_700_000,
				notes: 'Diskon pengambilan 4 roll'
			}
		],
		payments: [
			{
				id: '82000000-0000-4000-8000-000000000001',
				paymentNumber: 'PAY-PUR-202612-0001',
				purchaseId: '80000000-0000-4000-8000-000000000001',
				paymentDate: '2026-12-10',
				amount: 10_000_000,
				currency: 'IDR',
				paymentMethod: 'TRANSFER',
				referenceNumber: 'BCA-88291002',
				notes: 'DP 50% saat barang tiba',
				createdByName: 'Siti Rahmawati',
				createdAt: new Date('2026-12-10T10:00:00Z')
			},
			{
				id: '82000000-0000-4000-8000-000000000002',
				paymentNumber: 'PAY-PUR-202612-0002',
				purchaseId: '80000000-0000-4000-8000-000000000001',
				paymentDate: '2026-12-12',
				amount: 9_000_000,
				currency: 'IDR',
				paymentMethod: 'TRANSFER',
				referenceNumber: 'BCA-88294511',
				notes: 'Pelunasan nota',
				createdByName: 'Siti Rahmawati',
				createdAt: new Date('2026-12-12T14:00:00Z')
			}
		]
	},
	{
		id: '80000000-0000-4000-8000-000000000002',
		purchaseNumber: 'PUR-202612-0002',
		supplierId: '30000000-0000-4000-8000-000000000002',
		supplierName: 'CV Bintang Tinta Nusantara',
		supplierInvoiceNumber: 'BTN-2612-084',
		purchaseDate: '2026-12-16',
		dueDate: '2026-12-30',
		subtotalAmount: 8_400_000,
		discountAmount: 0,
		totalAmount: 8_400_000,
		paidAmount: 3_400_000,
		remainingAmount: 5_000_000,
		currency: 'IDR',
		status: 'CONFIRMED',
		paymentStatus: 'PARTIAL',
		notes: 'Tinta Eco-Solvent CMYK batch Desember',
		cancellationReason: null,
		createdByName: 'Andi Pratama',
		confirmedAt: new Date('2026-12-16T11:20:00Z'),
		cancelledAt: null,
		createdAt: new Date('2026-12-16T11:00:00Z'),
		updatedAt: new Date('2026-12-16T15:30:00Z'),
		items: [
			{
				id: '81000000-0000-4000-8000-000000000003',
				purchaseId: '80000000-0000-4000-8000-000000000002',
				materialId: '50000000-0000-4000-8000-000000000006',
				materialSku: 'INK-ECO-BLK-1L',
				materialName: 'Tinta Eco-Solvent — Black 1 Liter',
				uomId: '10000000-0000-4000-8000-000000000003',
				uomName: 'Dus',
				baseUomName: 'Botol',
				conversionFactor: 12,
				qty: 2,
				unitPrice: 4_200_000,
				discountAmount: 0,
				subtotal: 8_400_000,
				notes: '1 Dus = 12 Botol'
			}
		],
		payments: [
			{
				id: '82000000-0000-4000-8000-000000000003',
				paymentNumber: 'PAY-PUR-202612-0003',
				purchaseId: '80000000-0000-4000-8000-000000000002',
				paymentDate: '2026-12-16',
				amount: 3_400_000,
				currency: 'IDR',
				paymentMethod: 'TRANSFER',
				referenceNumber: 'MDR-9910234',
				notes: 'DP awal',
				createdByName: 'Siti Rahmawati',
				createdAt: new Date('2026-12-16T15:30:00Z')
			}
		]
	},
	{
		id: '80000000-0000-4000-8000-000000000003',
		purchaseNumber: 'PUR-202612-0003',
		supplierId: '30000000-0000-4000-8000-000000000003',
		supplierName: 'UD Jaya Sticker Mandiri',
		supplierInvoiceNumber: 'JSM/12/441',
		purchaseDate: '2026-12-19',
		dueDate: '2026-12-26',
		subtotalAmount: 6_350_000,
		discountAmount: 150_000,
		totalAmount: 6_200_000,
		paidAmount: 0,
		remainingAmount: 6_200_000,
		currency: 'IDR',
		status: 'CONFIRMED',
		paymentStatus: 'UNPAID',
		notes: 'Tempo 7 hari dari tanggal faktur',
		cancellationReason: null,
		createdByName: 'Andi Pratama',
		confirmedAt: new Date('2026-12-19T13:45:00Z'),
		cancelledAt: null,
		createdAt: new Date('2026-12-19T13:30:00Z'),
		updatedAt: new Date('2026-12-19T13:45:00Z'),
		items: [
			{
				id: '81000000-0000-4000-8000-000000000004',
				purchaseId: '80000000-0000-4000-8000-000000000003',
				materialId: '50000000-0000-4000-8000-000000000003',
				materialSku: 'VNL-RIT-GLS-126',
				materialName: 'Vinyl Sticker Ritrama — Glossy 1.26m x 50m',
				uomId: '10000000-0000-4000-8000-000000000001',
				uomName: 'Roll',
				baseUomName: 'Roll',
				conversionFactor: 1,
				qty: 5,
				unitPrice: 1_270_000,
				discountAmount: 0,
				subtotal: 6_350_000,
				notes: null
			}
		],
		payments: []
	},
	{
		id: '80000000-0000-4000-8000-000000000004',
		purchaseNumber: 'PUR-202612-0004',
		supplierId: '30000000-0000-4000-8000-000000000001',
		supplierName: 'PT Surya Media Grafika',
		supplierInvoiceNumber: null,
		purchaseDate: '2026-12-22',
		dueDate: '2027-01-05',
		subtotalAmount: 4_500_000,
		discountAmount: 0,
		totalAmount: 4_500_000,
		paidAmount: 0,
		remainingAmount: 4_500_000,
		currency: 'IDR',
		status: 'DRAFT',
		paymentStatus: 'UNPAID',
		notes: 'Menunggu konfirmasi harga final dari sales supplier',
		cancellationReason: null,
		createdByName: 'Andi Pratama',
		confirmedAt: null,
		cancelledAt: null,
		createdAt: new Date('2026-12-22T09:00:00Z'),
		updatedAt: new Date('2026-12-22T09:00:00Z'),
		items: [
			{
				id: '81000000-0000-4000-8000-000000000005',
				purchaseId: '80000000-0000-4000-8000-000000000004',
				materialId: '50000000-0000-4000-8000-000000000001',
				materialSku: 'FLX-280-320',
				materialName: 'Flexi Frontlit 280gsm — 3.2m x 70m',
				uomId: '10000000-0000-4000-8000-000000000001',
				uomName: 'Roll',
				baseUomName: 'Roll',
				conversionFactor: 1,
				qty: 3,
				unitPrice: 1_500_000,
				discountAmount: 0,
				subtotal: 4_500_000,
				notes: null
			}
		],
		payments: []
	},
	{
		id: '80000000-0000-4000-8000-000000000005',
		purchaseNumber: 'PUR-202612-0005',
		supplierId: null,
		supplierName: 'Toko Jaya Abadi (Beli Dadakan)',
		supplierInvoiceNumber: 'NOTA-0092',
		purchaseDate: '2026-12-18',
		dueDate: null,
		subtotalAmount: 950_000,
		discountAmount: 0,
		totalAmount: 950_000,
		paidAmount: 0,
		remainingAmount: 0,
		currency: 'IDR',
		status: 'CANCELLED',
		paymentStatus: 'UNPAID',
		notes: 'Pembelian lem dan double tape darurat',
		cancellationReason: 'Salah input item bahan, dibuat ulang di nota baru',
		createdByName: 'Andi Pratama',
		confirmedAt: new Date('2026-12-18T10:00:00Z'),
		cancelledAt: new Date('2026-12-18T10:30:00Z'),
		createdAt: new Date('2026-12-18T09:50:00Z'),
		updatedAt: new Date('2026-12-18T10:30:00Z'),
		items: [
			{
				id: '81000000-0000-4000-8000-000000000006',
				purchaseId: '80000000-0000-4000-8000-000000000005',
				materialId: '50000000-0000-4000-8000-000000000001',
				materialSku: 'FLX-280-320',
				materialName: 'Flexi Frontlit 280gsm — 3.2m x 70m',
				uomId: '10000000-0000-4000-8000-000000000001',
				uomName: 'Roll',
				baseUomName: 'Roll',
				conversionFactor: 1,
				qty: 1,
				unitPrice: 950_000,
				discountAmount: 0,
				subtotal: 950_000,
				notes: null
			}
		],
		payments: []
	}
];

function computePaymentStatus(paidAmount: number, totalAmount: number): PurchasePaymentStatus {
	if (paidAmount <= 0) return 'UNPAID';
	if (paidAmount >= totalAmount) return 'PAID';
	return 'PARTIAL';
}

function toSummary(p: Purchase): PurchaseSummary {
	return {
		id: p.id,
		purchaseNumber: p.purchaseNumber,
		supplierId: p.supplierId,
		supplierName: p.supplierName,
		supplierInvoiceNumber: p.supplierInvoiceNumber,
		purchaseDate: p.purchaseDate,
		dueDate: p.dueDate,
		totalAmount: p.totalAmount,
		paidAmount: p.paidAmount,
		remainingAmount: p.remainingAmount,
		status: p.status,
		paymentStatus: p.paymentStatus,
		itemCount: p.items.length,
		createdAt: p.createdAt
	};
}

export class MockPurchaseRepository implements PurchaseRepository {
	private purchases: Purchase[] = structuredClone(INITIAL_PURCHASES);
	private purchaseSeq = 6;
	private paymentSeq = 4;

	private async resolveItems(
		purchaseId: string,
		inputs: PurchaseFormInput['items']
	): Promise<PurchaseItem[]> {
		const matRes = await materialRepository.listMaterials({ perPage: 200 });
		const catalog = matRes.ok ? matRes.data.items : [];

		return inputs.map((item) => {
			const material = catalog.find((m) => m.id === item.materialId);
			const conversion = material?.conversions.find((c) => c.uomId === item.uomId);
			const uomName =
				item.uomId === material?.baseUomId
					? material.baseUomName
					: (conversion?.uomName ?? material?.baseUomName ?? 'Unit');
			const conversionFactor =
				item.uomId === material?.baseUomId ? 1 : (conversion?.conversionFactor ?? 1);
			const subtotal = Math.max(0, Math.round(item.qty * item.unitPrice) - item.discountAmount);

			return {
				id: crypto.randomUUID(),
				purchaseId,
				materialId: item.materialId,
				materialSku: material?.sku ?? 'SKU-CUSTOM',
				materialName: material ? `${material.productName} — ${material.variantName}` : 'Material',
				uomId: item.uomId,
				uomName,
				baseUomName: material?.baseUomName ?? uomName,
				conversionFactor,
				qty: item.qty,
				unitPrice: item.unitPrice,
				discountAmount: item.discountAmount,
				subtotal,
				notes: item.notes.trim() || null
			};
		});
	}

	async list(params?: PurchaseListParams): Promise<Result<PurchaseListResult>> {
		await sleep(MOCK_DELAY_MS);

		const stats = {
			totalConfirmedAmount: this.purchases
				.filter((p) => p.status === 'CONFIRMED')
				.reduce((acc, p) => acc + p.totalAmount, 0),
			totalOutstandingAmount: this.purchases
				.filter((p) => p.status === 'CONFIRMED')
				.reduce((acc, p) => acc + p.remainingAmount, 0),
			unpaidOrPartialCount: this.purchases.filter(
				(p) => p.status === 'CONFIRMED' && p.paymentStatus !== 'PAID'
			).length,
			draftCount: this.purchases.filter((p) => p.status === 'DRAFT').length
		};

		let filtered = [...this.purchases];

		if (params?.search?.trim()) {
			const q = params.search.trim().toLowerCase();
			filtered = filtered.filter(
				(p) =>
					p.purchaseNumber.toLowerCase().includes(q) ||
					p.supplierName.toLowerCase().includes(q) ||
					(p.supplierInvoiceNumber?.toLowerCase().includes(q) ?? false)
			);
		}

		if (params?.status && params.status !== 'ALL') {
			filtered = filtered.filter((p) => p.status === params.status);
		}

		if (params?.paymentStatus && params.paymentStatus !== 'ALL') {
			filtered = filtered.filter((p) => p.paymentStatus === params.paymentStatus);
		}

		if (params?.supplierId) {
			filtered = filtered.filter((p) => p.supplierId === params.supplierId);
		}

		if (params?.dateFrom) {
			filtered = filtered.filter((p) => p.purchaseDate >= params.dateFrom!);
		}

		if (params?.dateTo) {
			filtered = filtered.filter((p) => p.purchaseDate <= params.dateTo!);
		}

		filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

		const page = params?.page ?? 1;
		const perPage = params?.perPage ?? 10;
		const totalData = filtered.length;
		const totalPages = Math.max(1, Math.ceil(totalData / perPage));
		const start = (page - 1) * perPage;
		const items = filtered.slice(start, start + perPage).map(toSummary);

		return ok({
			items,
			meta: { page, perPage, totalData, totalPages },
			stats
		});
	}

	async getById(id: string): Promise<Result<Purchase>> {
		await sleep(MOCK_DELAY_MS);
		const found = this.purchases.find((p) => p.id === id);
		if (!found) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		return ok(structuredClone(found));
	}

	async create(
		input: PurchaseFormInput,
		options?: CreatePurchaseOptions
	): Promise<Result<Purchase>> {
		await sleep(MOCK_DELAY_MS);
		const id = crypto.randomUUID();
		const purchaseNumber = `PUR-202612-${String(this.purchaseSeq++).padStart(4, '0')}`;
		const items = await this.resolveItems(id, input.items);
		const subtotalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
		const totalAmount = Math.max(0, subtotalAmount - input.discountAmount);
		const nowDate = new Date();
		const isConfirmed = options?.autoConfirm ?? false;

		const created: Purchase = {
			id,
			purchaseNumber,
			supplierId: input.supplierId || null,
			supplierName: input.supplierName.trim(),
			supplierInvoiceNumber: input.supplierInvoiceNumber.trim() || null,
			purchaseDate: input.purchaseDate,
			dueDate: input.dueDate || null,
			subtotalAmount,
			discountAmount: input.discountAmount,
			totalAmount,
			paidAmount: 0,
			remainingAmount: totalAmount,
			currency: 'IDR',
			status: isConfirmed ? 'CONFIRMED' : 'DRAFT',
			paymentStatus: 'UNPAID',
			notes: input.notes.trim() || null,
			cancellationReason: null,
			createdByName: 'Admin Operasional',
			confirmedAt: isConfirmed ? nowDate : null,
			cancelledAt: null,
			createdAt: nowDate,
			updatedAt: nowDate,
			items,
			payments: []
		};

		this.purchases.unshift(created);
		return ok(structuredClone(created));
	}

	async update(id: string, input: PurchaseFormInput): Promise<Result<Purchase>> {
		await sleep(MOCK_DELAY_MS);
		const idx = this.purchases.findIndex((p) => p.id === id);
		if (idx === -1) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		const target = this.purchases[idx];
		if (target.status !== 'DRAFT') {
			return err(new AppError('VALIDATION_ERROR', 'Hanya transaksi DRAFT yang dapat diubah', 422));
		}

		const items = await this.resolveItems(id, input.items);
		const subtotalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
		const totalAmount = Math.max(0, subtotalAmount - input.discountAmount);

		const updated: Purchase = {
			...target,
			supplierId: input.supplierId || null,
			supplierName: input.supplierName.trim(),
			supplierInvoiceNumber: input.supplierInvoiceNumber.trim() || null,
			purchaseDate: input.purchaseDate,
			dueDate: input.dueDate || null,
			subtotalAmount,
			discountAmount: input.discountAmount,
			totalAmount,
			remainingAmount: totalAmount,
			notes: input.notes.trim() || null,
			updatedAt: new Date(),
			items
		};

		this.purchases[idx] = updated;
		return ok(structuredClone(updated));
	}

	async delete(id: string): Promise<Result<void>> {
		await sleep(MOCK_DELAY_MS);
		const idx = this.purchases.findIndex((p) => p.id === id);
		if (idx === -1) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		if (this.purchases[idx].status !== 'DRAFT') {
			return err(new AppError('VALIDATION_ERROR', 'Hanya transaksi DRAFT yang dapat dihapus', 422));
		}
		this.purchases.splice(idx, 1);
		return ok(undefined);
	}

	async confirm(id: string): Promise<Result<Purchase>> {
		await sleep(MOCK_DELAY_MS);
		const idx = this.purchases.findIndex((p) => p.id === id);
		if (idx === -1) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		const target = this.purchases[idx];
		if (target.status !== 'DRAFT') {
			return err(
				new AppError('VALIDATION_ERROR', 'Transaksi sudah dikonfirmasi atau dibatalkan', 422)
			);
		}

		const nowDate = new Date();
		const updated: Purchase = {
			...target,
			status: 'CONFIRMED',
			confirmedAt: nowDate,
			updatedAt: nowDate
		};
		this.purchases[idx] = updated;
		return ok(structuredClone(updated));
	}

	async cancel(id: string, input: CancelPurchaseInput): Promise<Result<Purchase>> {
		await sleep(MOCK_DELAY_MS);
		const idx = this.purchases.findIndex((p) => p.id === id);
		if (idx === -1) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		const target = this.purchases[idx];
		if (target.status !== 'CONFIRMED') {
			return err(
				new AppError('VALIDATION_ERROR', 'Hanya transaksi CONFIRMED yang dapat dibatalkan', 422)
			);
		}
		if (target.paidAmount > 0) {
			return err(
				new AppError(
					'VALIDATION_ERROR',
					'Transaksi yang sudah memiliki pembayaran tidak dapat dibatalkan',
					422
				)
			);
		}

		const nowDate = new Date();
		const updated: Purchase = {
			...target,
			status: 'CANCELLED',
			remainingAmount: 0,
			cancellationReason: input.reason.trim(),
			cancelledAt: nowDate,
			updatedAt: nowDate
		};
		this.purchases[idx] = updated;
		return ok(structuredClone(updated));
	}

	async recordPayment(id: string, input: RecordPaymentInput): Promise<Result<PurchasePayment>> {
		await sleep(MOCK_DELAY_MS);
		const idx = this.purchases.findIndex((p) => p.id === id);
		if (idx === -1) {
			return err(new AppError('NOT_FOUND', 'Transaksi pembelian tidak ditemukan', 404));
		}
		const target = this.purchases[idx];
		if (target.status !== 'CONFIRMED') {
			return err(
				new AppError(
					'VALIDATION_ERROR',
					'Pembayaran hanya dapat dicatat untuk transaksi CONFIRMED',
					422
				)
			);
		}
		if (input.amount <= 0 || input.amount > target.remainingAmount) {
			return err(
				new AppError(
					'VALIDATION_ERROR',
					'Nominal pembayaran melebihi sisa hutang atau tidak valid',
					422
				)
			);
		}

		const payment: PurchasePayment = {
			id: crypto.randomUUID(),
			paymentNumber: `PAY-PUR-202612-${String(this.paymentSeq++).padStart(4, '0')}`,
			purchaseId: id,
			paymentDate: input.paymentDate,
			amount: input.amount,
			currency: 'IDR',
			paymentMethod: input.paymentMethod,
			referenceNumber: input.referenceNumber.trim() || null,
			notes: input.notes.trim() || null,
			createdByName: 'Admin Operasional',
			createdAt: new Date()
		};

		const nextPaid = target.paidAmount + input.amount;
		const nextRemaining = Math.max(0, target.totalAmount - nextPaid);
		const updated: Purchase = {
			...target,
			paidAmount: nextPaid,
			remainingAmount: nextRemaining,
			paymentStatus: computePaymentStatus(nextPaid, target.totalAmount),
			payments: [payment, ...target.payments],
			updatedAt: new Date()
		};

		this.purchases[idx] = updated;
		return ok(structuredClone(payment));
	}
}
