import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { createQuery, useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import type { MaterialVariant } from '../../../material/domain/material.entity';
import { materialUseCases } from '../../../material/infrastructure/material.container';
import { supplierUseCases } from '../../../supplier/infrastructure/supplier.container';
import type {
	PurchaseFormInput,
	PurchasePaymentMethod,
	PurchasePaymentStatus
} from '../../domain/purchase.entity';
import { purchaseFormSchema } from '../../domain/purchase.schema';
import { purchaseKeys } from '../../application/purchase.usecases';
import { purchaseUseCases } from '../../infrastructure/purchase.container';
import { formatIdr, getTodayIsoDate } from '../utils/purchase-format';

export interface DraftPurchaseHeaderErrors {
	supplier?: string;
	supplierInvoiceNumber?: string;
	purchaseDate?: string;
}

export interface DraftPurchaseItemErrors {
	materialId?: string;
	uomId?: string;
	qty?: string;
	unitPrice?: string;
	discountAmount?: string;
}

export interface DraftPurchaseLineItem {
	rowKey: string;
	materialId: string;
	uomId: string;
	qty: number | undefined;
	unitPrice: number | undefined;
	discountAmount: number | undefined;
	notes: string;
}

function createEmptyLineItem(): DraftPurchaseLineItem {
	return {
		rowKey: crypto.randomUUID(),
		materialId: '',
		uomId: '',
		qty: 1,
		unitPrice: undefined,
		discountAmount: 0,
		notes: ''
	};
}

export function usePurchaseForm(editPurchaseId?: () => string | undefined) {
	const queryClient = useQueryClient();

	let supplierMode = $state<'REGISTERED' | 'FREETEXT'>('REGISTERED');
	let supplierId = $state<string>('');
	let supplierName = $state<string>('');
	let supplierInvoiceNumber = $state<string>('');
	let purchaseDate = $state<string>(getTodayIsoDate());
	let dueDate = $state<string>('');
	let discountAmountNum = $state<number | undefined>(0);
	let notes = $state<string>('');
	let items = $state<DraftPurchaseLineItem[]>([]);

	// Panel form 1 item sebelum masuk ke tabel keranjang
	let draftItem = $state<DraftPurchaseLineItem>(createEmptyLineItem());
	let editingRowKey = $state<string | null>(null);
	let itemFieldErrors = $state<DraftPurchaseItemErrors>({});

	// Pembayaran awal (hanya berlaku saat Simpan & Konfirmasi di /purchasing/new)
	let initialPaymentAmountNum = $state<number | undefined>(undefined);
	let initialPaymentMethod = $state<PurchasePaymentMethod>('TRANSFER');
	let initialPaymentReference = $state<string>('');

	let validationError = $state<string | null>(null);
	let headerFieldErrors = $state<DraftPurchaseHeaderErrors>({});
	let isSubmitting = $state(false);
	let confirmModalOpen = $state(false);
	let initializedForId = $state<string | null>(null);

	const suppliersQuery = createQuery(() => ({
		queryKey: ['suppliers', 'lookup', 'purchase-form'],
		queryFn: async () => {
			const res = await supplierUseCases.lookup();
			if (!res.ok) throw res.error;
			return res.data;
		}
	}));

	const materialsQuery = createQuery(() => ({
		queryKey: ['materials', 'list', 'purchase-form'],
		queryFn: async () => {
			const res = await materialUseCases.listMaterials({ status: 'ACTIVE', perPage: 200 });
			if (!res.ok) throw res.error;
			return res.data.items;
		}
	}));

	const existingQuery = createQuery(() => {
		const id = editPurchaseId?.();
		return {
			queryKey: purchaseKeys.detail(id ?? ''),
			enabled: Boolean(id),
			queryFn: async () => {
				if (!id) throw new Error('ID pembelian tidak ditemukan');
				const res = await purchaseUseCases.getById(id);
				if (!res.ok) throw res.error;
				return res.data;
			}
		};
	});

	$effect(() => {
		const id = editPurchaseId?.();
		const data = existingQuery.data;
		if (!id || !data || initializedForId === id) return;

		initializedForId = id;
		supplierMode = data.supplierId ? 'REGISTERED' : 'FREETEXT';
		supplierId = data.supplierId ?? '';
		supplierName = data.supplierName;
		supplierInvoiceNumber = data.supplierInvoiceNumber ?? '';
		purchaseDate = data.purchaseDate;
		dueDate = data.dueDate ?? '';
		discountAmountNum = data.discountAmount;
		notes = data.notes ?? '';
		items = data.items.map((it) => ({
			rowKey: it.id,
			materialId: it.materialId,
			uomId: it.uomId,
			qty: it.qty,
			unitPrice: it.unitPrice,
			discountAmount: it.discountAmount,
			notes: it.notes ?? ''
		}));
	});

	const materialCatalog = $derived(materialsQuery.data ?? []);
	const supplierOptions = $derived(suppliersQuery.data ?? []);

	function getMaterialById(materialId: string): MaterialVariant | undefined {
		return materialCatalog.find((m) => m.id === materialId);
	}

	function getUomOptionsForMaterial(materialId: string) {
		const mat = getMaterialById(materialId);
		if (!mat) return [];
		const baseOption = {
			uomId: mat.baseUomId,
			uomName: mat.baseUomName,
			conversionFactor: 1,
			isBase: true
		};
		const conversionOptions = mat.conversions
			.filter((c) => c.uomId !== mat.baseUomId)
			.map((c) => ({
				uomId: c.uomId,
				uomName: c.uomName,
				conversionFactor: c.conversionFactor,
				isBase: false
			}));
		return [baseOption, ...conversionOptions];
	}

	function getLineSubtotal(row: DraftPurchaseLineItem): number {
		const qty = row.qty ?? 0;
		const price = row.unitPrice ?? 0;
		const disc = row.discountAmount ?? 0;
		return Math.max(0, Math.round(qty * price) - disc);
	}

	const subtotalAmount = $derived(items.reduce((sum, row) => sum + getLineSubtotal(row), 0));
	const headerDiscount = $derived(Math.max(0, discountAmountNum ?? 0));
	const grandTotal = $derived(Math.max(0, subtotalAmount - headerDiscount));

	const initialPaymentAmount = $derived(Math.max(0, initialPaymentAmountNum ?? 0));
	const initialRemainingAmount = $derived(Math.max(0, grandTotal - initialPaymentAmount));
	const previewPaymentStatus = $derived<PurchasePaymentStatus>(
		initialPaymentAmount <= 0 ? 'UNPAID' : initialPaymentAmount >= grandTotal ? 'PAID' : 'PARTIAL'
	);

	function clearHeaderFieldError(field: keyof DraftPurchaseHeaderErrors) {
		if (!headerFieldErrors[field]) return;
		const next = { ...headerFieldErrors };
		delete next[field];
		headerFieldErrors = next;
	}

	function handleSelectSupplier(nextSupplierId: string) {
		supplierId = nextSupplierId;
		const found = supplierOptions.find((s) => s.id === nextSupplierId);
		supplierName = found?.name ?? '';
		clearHeaderFieldError('supplier');
	}

	function handleSupplierModeChange(mode: 'REGISTERED' | 'FREETEXT') {
		supplierMode = mode;
		clearHeaderFieldError('supplier');
		if (mode === 'FREETEXT') {
			supplierId = '';
		} else if (supplierId) {
			const found = supplierOptions.find((s) => s.id === supplierId);
			supplierName = found?.name ?? '';
		} else {
			supplierName = '';
		}
	}

	function clearItemFieldError(field: keyof DraftPurchaseItemErrors) {
		if (!itemFieldErrors[field]) return;
		const next = { ...itemFieldErrors };
		delete next[field];
		itemFieldErrors = next;
	}

	function handleSelectDraftMaterial(nextMaterialId: string) {
		const mat = getMaterialById(nextMaterialId);
		const defaultPurchaseConv = mat?.conversions.find((c) => c.isDefaultPurchase);
		const defaultUomId = defaultPurchaseConv?.uomId ?? mat?.baseUomId ?? '';

		itemFieldErrors = {
			...itemFieldErrors,
			materialId: undefined,
			uomId: undefined
		};
		draftItem = {
			...draftItem,
			materialId: nextMaterialId,
			uomId: defaultUomId,
			// Harga beli default sengaja dikosongkan agar user input sesuai nota supplier
			unitPrice: undefined
		};
	}

	function addOrUpdateCartItem() {
		const errors: DraftPurchaseItemErrors = {};

		if (!draftItem.materialId) {
			errors.materialId = 'SKU wajib dipilih.';
		}
		if (!draftItem.uomId) {
			errors.uomId = 'Satuan wajib dipilih.';
		}

		const qty = draftItem.qty;
		if (qty === undefined || Number.isNaN(qty) || qty <= 0) {
			errors.qty = 'Qty wajib diisi lebih dari 0.';
		}

		const unitPrice = draftItem.unitPrice;
		if (unitPrice === undefined || Number.isNaN(unitPrice)) {
			errors.unitPrice = 'Harga satuan wajib diisi.';
		} else if (unitPrice < 0) {
			errors.unitPrice = 'Harga satuan tidak boleh negatif.';
		}

		const rawDiscount = draftItem.discountAmount ?? 0;
		if (rawDiscount < 0) {
			errors.discountAmount = 'Diskon tidak boleh negatif.';
		}

		if (Object.keys(errors).length > 0) {
			itemFieldErrors = errors;
			toast.warning('Form item belum lengkap', {
				description: 'Silakan lengkapi seluruh field item yang wajib diisi.'
			});
			return;
		}

		itemFieldErrors = {};
		const discountAmount = Math.max(0, rawDiscount);

		const nextRow: DraftPurchaseLineItem = {
			...draftItem,
			qty: qty!,
			unitPrice: unitPrice!,
			discountAmount
		};

		const mat = getMaterialById(nextRow.materialId);
		const uomOpt = getUomOptionsForMaterial(nextRow.materialId).find(
			(u) => u.uomId === nextRow.uomId
		);
		const itemLabel = mat ? `${mat.productName} (${mat.variantName})` : 'Item';
		const uomLabel = uomOpt?.uomName ?? '';
		const subtotalText = formatIdr(getLineSubtotal(nextRow));

		if (editingRowKey) {
			items = items.map((row) => (row.rowKey === editingRowKey ? nextRow : row));
			editingRowKey = null;
			toast.info('Item keranjang diperbarui', {
				description: `${nextRow.qty} ${uomLabel} ${itemLabel} · Subtotal ${subtotalText}`
			});
		} else {
			const duplicateIndex = items.findIndex(
				(row) =>
					row.materialId === nextRow.materialId &&
					row.uomId === nextRow.uomId &&
					row.unitPrice === nextRow.unitPrice
			);

			if (duplicateIndex !== -1) {
				const existing = items[duplicateIndex];
				const mergedNotes = [existing.notes.trim(), nextRow.notes.trim()]
					.filter(Boolean)
					.join('; ');
				const mergedRow: DraftPurchaseLineItem = {
					...existing,
					qty: (existing.qty ?? 0) + (nextRow.qty ?? 0),
					discountAmount: (existing.discountAmount ?? 0) + (nextRow.discountAmount ?? 0),
					notes: mergedNotes
				};
				items = items.map((row, idx) => (idx === duplicateIndex ? mergedRow : row));
				toast.info('Qty item di keranjang ditambahkan', {
					description: `Total ${mergedRow.qty} ${uomLabel} ${itemLabel} · Subtotal ${formatIdr(getLineSubtotal(mergedRow))}`
				});
			} else {
				items = [...items, nextRow];
				toast.info('Item ditambahkan ke keranjang', {
					description: `${nextRow.qty} ${uomLabel} ${itemLabel} · Subtotal ${subtotalText}`
				});
			}
		}

		draftItem = createEmptyLineItem();
	}

	function startEditCartItem(row: DraftPurchaseLineItem) {
		itemFieldErrors = {};
		editingRowKey = row.rowKey;
		draftItem = { ...row };
	}

	function cancelEditCartItem() {
		itemFieldErrors = {};
		editingRowKey = null;
		draftItem = createEmptyLineItem();
	}

	function removeItemRow(rowKey: string) {
		if (editingRowKey === rowKey) {
			cancelEditCartItem();
		}
		items = items.filter((row) => row.rowKey !== rowKey);
	}

	function setFullPaymentShortcut() {
		initialPaymentAmountNum = grandTotal > 0 ? grandTotal : 0;
	}

	function buildValidatedInput(): PurchaseFormInput | null {
		validationError = null;
		const nextHeaderErrors: DraftPurchaseHeaderErrors = {};

		if (supplierMode === 'REGISTERED') {
			if (!supplierId) {
				nextHeaderErrors.supplier = 'Supplier wajib dipilih.';
			}
		} else if (!supplierName.trim()) {
			nextHeaderErrors.supplier = 'Nama supplier wajib diisi.';
		}

		if (!supplierInvoiceNumber.trim()) {
			nextHeaderErrors.supplierInvoiceNumber = 'No. faktur wajib diisi.';
		}

		if (!purchaseDate.trim()) {
			nextHeaderErrors.purchaseDate = 'Tanggal beli wajib diisi.';
		}

		headerFieldErrors = nextHeaderErrors;

		if (Object.keys(nextHeaderErrors).length > 0) {
			toast.warning('Informasi transaksi belum lengkap', {
				description: 'Silakan lengkapi supplier, no. faktur, dan tanggal beli terlebih dahulu.'
			});
			return null;
		}

		if (items.length === 0) {
			validationError = 'Minimal harus ada 1 item di keranjang pembelian.';
			toast.warning('Keranjang pembelian masih kosong', {
				description: 'Tambahkan minimal 1 item ke keranjang sebelum menyimpan transaksi.'
			});
			return null;
		}

		for (let i = 0; i < items.length; i++) {
			const row = items[i];
			if (!row.materialId) {
				validationError = `Baris #${i + 1}: Pilih material terlebih dahulu.`;
				return null;
			}
			if (row.unitPrice === undefined || Number.isNaN(row.unitPrice)) {
				validationError = `Baris #${i + 1}: Harga satuan wajib diisi sesuai nota supplier.`;
				return null;
			}
		}

		const candidate: PurchaseFormInput = {
			supplierId: supplierMode === 'REGISTERED' && supplierId ? supplierId : null,
			supplierName: supplierName.trim(),
			supplierInvoiceNumber: supplierInvoiceNumber.trim(),
			purchaseDate,
			dueDate,
			discountAmount: headerDiscount,
			notes: notes.trim(),
			items: items.map((row) => ({
				materialId: row.materialId,
				uomId: row.uomId,
				qty: row.qty ?? 0,
				unitPrice: row.unitPrice ?? 0,
				discountAmount: Math.max(0, row.discountAmount ?? 0),
				notes: row.notes.trim()
			}))
		};

		const parsed = purchaseFormSchema.safeParse(candidate);
		if (!parsed.success) {
			validationError = parsed.error.issues[0]?.message ?? 'Periksa kembali isian form pembelian.';
			toast.warning('Form pembelian belum valid', {
				description: validationError
			});
			return null;
		}

		return parsed.data;
	}

	function requestConfirmSubmit() {
		const validated = buildValidatedInput();
		if (!validated) return;

		if (initialPaymentAmount > grandTotal) {
			validationError = 'Jumlah dibayar tidak boleh melebihi Grand Total.';
			toast.warning('Nominal pembayaran tidak valid', {
				description: validationError
			});
			return;
		}

		confirmModalOpen = true;
	}

	async function submitAsDraft() {
		const validated = buildValidatedInput();
		if (!validated) return;

		isSubmitting = true;
		try {
			const id = editPurchaseId?.();
			const res = id
				? await purchaseUseCases.update(id, validated)
				: await purchaseUseCases.create(validated, { autoConfirm: false });

			if (!res.ok) {
				toast.danger('Gagal menyimpan draft', { description: res.error.message });
				return;
			}

			toast.success(id ? 'Draft pembelian diperbarui' : 'Draft pembelian disimpan', {
				description: `Nota ${res.data.purchaseNumber} tersimpan sebagai Draft.`
			});
			await queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
			if (id) {
				await queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(id) });
			}
			await goto(resolve('/(app)/purchasing/[id]', { id: res.data.id }));
		} finally {
			isSubmitting = false;
		}
	}

	async function submitAndConfirm() {
		const validated = buildValidatedInput();
		if (!validated) {
			confirmModalOpen = false;
			return;
		}
		if (initialPaymentAmount > grandTotal) {
			validationError = 'Jumlah dibayar sekarang tidak boleh melebihi Grand Total.';
			confirmModalOpen = false;
			return;
		}

		isSubmitting = true;
		try {
			const id = editPurchaseId?.();
			let confirmedId: string;
			let purchaseNumber: string;

			if (id) {
				const updateRes = await purchaseUseCases.update(id, validated);
				if (!updateRes.ok) {
					toast.danger('Gagal memperbarui draft', { description: updateRes.error.message });
					return;
				}
				const confirmRes = await purchaseUseCases.confirm(id);
				if (!confirmRes.ok) {
					toast.danger('Gagal mengonfirmasi pembelian', { description: confirmRes.error.message });
					return;
				}
				confirmedId = confirmRes.data.id;
				purchaseNumber = confirmRes.data.purchaseNumber;
			} else {
				const createRes = await purchaseUseCases.create(validated, { autoConfirm: true });
				if (!createRes.ok) {
					toast.danger('Gagal menyimpan pembelian', { description: createRes.error.message });
					return;
				}
				confirmedId = createRes.data.id;
				purchaseNumber = createRes.data.purchaseNumber;
			}

			// Step 2: catat pembayaran awal jika nominal > 0
			if (initialPaymentAmount > 0) {
				const payRes = await purchaseUseCases.recordPayment(confirmedId, {
					paymentDate: purchaseDate,
					amount: initialPaymentAmount,
					paymentMethod: initialPaymentMethod,
					referenceNumber: initialPaymentReference.trim(),
					notes: initialPaymentAmount >= grandTotal ? 'Pelunasan langsung' : 'DP awal pembelian'
				});

				if (!payRes.ok) {
					toast.danger('Nota dikonfirmasi, tetapi pembayaran awal gagal dicatat', {
						description: `${payRes.error.message}. Anda dapat mengulang pembayaran di halaman detail.`
					});
					confirmModalOpen = false;
					await queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
					await goto(resolve('/(app)/purchasing/[id]', { id: confirmedId }));
					return;
				}
			}

			toast.success('Pembelian berhasil dikonfirmasi', {
				description: `Nota ${purchaseNumber} diposting dan stok gudang telah bertambah.`
			});
			confirmModalOpen = false;
			await queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
			await goto(resolve('/(app)/purchasing/[id]', { id: confirmedId }));
		} finally {
			isSubmitting = false;
		}
	}

	return {
		get supplierMode() {
			return supplierMode;
		},
		get supplierId() {
			return supplierId;
		},
		get supplierName() {
			return supplierName;
		},
		set supplierName(val: string) {
			supplierName = val;
		},
		get supplierInvoiceNumber() {
			return supplierInvoiceNumber;
		},
		set supplierInvoiceNumber(val: string) {
			supplierInvoiceNumber = val;
		},
		get purchaseDate() {
			return purchaseDate;
		},
		set purchaseDate(val: string) {
			purchaseDate = val;
		},
		get dueDate() {
			return dueDate;
		},
		set dueDate(val: string) {
			dueDate = val;
		},
		get discountAmountNum() {
			return discountAmountNum;
		},
		set discountAmountNum(val: number | undefined) {
			discountAmountNum = val;
		},
		get notes() {
			return notes;
		},
		set notes(val: string) {
			notes = val;
		},
		get items() {
			return items;
		},
		get draftItem() {
			return draftItem;
		},
		get editingRowKey() {
			return editingRowKey;
		},
		get itemFieldErrors() {
			return itemFieldErrors;
		},
		get initialPaymentAmountNum() {
			return initialPaymentAmountNum;
		},
		set initialPaymentAmountNum(val: number | undefined) {
			initialPaymentAmountNum = val;
		},
		get initialPaymentMethod() {
			return initialPaymentMethod;
		},
		set initialPaymentMethod(val: PurchasePaymentMethod) {
			initialPaymentMethod = val;
		},
		get initialPaymentReference() {
			return initialPaymentReference;
		},
		set initialPaymentReference(val: string) {
			initialPaymentReference = val;
		},
		get validationError() {
			return validationError;
		},
		get headerFieldErrors() {
			return headerFieldErrors;
		},
		get confirmModalOpen() {
			return confirmModalOpen;
		},
		set confirmModalOpen(val: boolean) {
			confirmModalOpen = val;
		},
		get isSubmitting() {
			return isSubmitting;
		},
		suppliersQuery,
		materialsQuery,
		existingQuery,
		get supplierOptions() {
			return supplierOptions;
		},
		get materialCatalog() {
			return materialCatalog;
		},
		get subtotalAmount() {
			return subtotalAmount;
		},
		get headerDiscount() {
			return headerDiscount;
		},
		get grandTotal() {
			return grandTotal;
		},
		get initialPaymentAmount() {
			return initialPaymentAmount;
		},
		get initialRemainingAmount() {
			return initialRemainingAmount;
		},
		get previewPaymentStatus() {
			return previewPaymentStatus;
		},
		getMaterialById,
		getUomOptionsForMaterial,
		getLineSubtotal,
		handleSelectSupplier,
		handleSupplierModeChange,
		clearHeaderFieldError,
		clearItemFieldError,
		handleSelectDraftMaterial,
		addOrUpdateCartItem,
		startEditCartItem,
		cancelEditCartItem,
		removeItemRow,
		setFullPaymentShortcut,
		requestConfirmSubmit,
		submitAsDraft,
		submitAndConfirm
	};
}
