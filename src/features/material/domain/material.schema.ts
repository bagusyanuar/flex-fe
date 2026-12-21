import { z } from 'zod';
import type {
	MaterialConversionInput,
	MaterialVariantFormInput,
	ProductFormInput,
	ProductInitialVariantInput,
	ProductUpdateInput
} from './material.entity';

export const materialConversionInputSchema = z.object({
	uomId: z.string().min(1, 'Satuan konversi wajib dipilih'),
	conversionFactor: z
		.number({ message: 'Faktor konversi wajib diisi' })
		.positive('Faktor konversi harus lebih dari 0'),
	sellPrice: z.number().min(0, 'Harga jual tidak boleh negatif').nullable(),
	isDefaultPurchase: z.boolean(),
	isDefaultSales: z.boolean()
}) satisfies z.ZodType<MaterialConversionInput>;

export const materialVariantFormSchema = z
	.object({
		productId: z.string().min(1, 'Grup produk wajib dipilih'),
		sku: z.string().trim().min(1, 'SKU wajib diisi').max(60, 'SKU maksimal 60 karakter'),
		variantName: z
			.string()
			.trim()
			.min(1, 'Nama item/varian wajib diisi')
			.max(120, 'Nama item/varian maksimal 120 karakter'),
		baseUomId: z.string().min(1, 'Satuan dasar wajib dipilih'),
		baseSellPrice: z
			.number({ message: 'Harga jual dasar wajib diisi' })
			.min(0, 'Harga jual dasar tidak boleh negatif'),
		minStock: z
			.number({ message: 'Stok minimum wajib diisi' })
			.min(0, 'Stok minimum tidak boleh negatif'),
		conversions: z.array(materialConversionInputSchema)
	})
	.superRefine((data, ctx) => {
		const seenUoms = new Set<string>();
		let defaultPurchaseCount = 0;
		let defaultSalesCount = 0;

		data.conversions.forEach((conv, index) => {
			if (conv.uomId === data.baseUomId) {
				ctx.addIssue({
					code: 'custom',
					path: ['conversions', index, 'uomId'],
					message: 'Satuan konversi tidak boleh sama dengan satuan dasar'
				});
			}
			if (seenUoms.has(conv.uomId)) {
				ctx.addIssue({
					code: 'custom',
					path: ['conversions', index, 'uomId'],
					message: 'Satuan konversi duplikat pada item ini'
				});
			}
			seenUoms.add(conv.uomId);

			if (conv.isDefaultPurchase) defaultPurchaseCount++;
			if (conv.isDefaultSales) defaultSalesCount++;
		});

		if (defaultPurchaseCount > 1) {
			ctx.addIssue({
				code: 'custom',
				path: ['conversions'],
				message: 'Maksimal 1 satuan default untuk Pembelian (PO)'
			});
		}
		if (defaultSalesCount > 1) {
			ctx.addIssue({
				code: 'custom',
				path: ['conversions'],
				message: 'Maksimal 1 satuan default untuk Penjualan (SO)'
			});
		}
	}) satisfies z.ZodType<MaterialVariantFormInput>;

export const productInitialVariantSchema = z.object({
	sku: z.string().trim().min(1, 'SKU wajib diisi').max(60, 'SKU maksimal 60 karakter'),
	variantName: z
		.string()
		.trim()
		.min(1, 'Nama item/varian wajib diisi')
		.max(120, 'Nama item/varian maksimal 120 karakter'),
	baseUomId: z.string().min(1, 'Satuan dasar wajib dipilih'),
	baseSellPrice: z
		.number({ message: 'Harga jual dasar wajib diisi' })
		.min(0, 'Harga jual dasar tidak boleh negatif'),
	minStock: z
		.number({ message: 'Stok minimum wajib diisi' })
		.min(0, 'Stok minimum tidak boleh negatif')
}) satisfies z.ZodType<ProductInitialVariantInput>;

export const productFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Nama produk wajib diisi')
		.max(120, 'Nama produk maksimal 120 karakter'),
	categoryId: z.string().min(1, 'Kategori wajib dipilih'),
	brandId: z.string().min(1, 'Brand wajib dipilih'),
	description: z.string().trim().max(500, 'Deskripsi maksimal 500 karakter'),
	variants: z.array(productInitialVariantSchema).min(1, 'Minimal tambahkan 1 item material awal')
}) satisfies z.ZodType<ProductFormInput>;

export const productUpdateSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Nama produk wajib diisi')
		.max(120, 'Nama produk maksimal 120 karakter'),
	categoryId: z.string().min(1, 'Kategori wajib dipilih'),
	brandId: z.string().min(1, 'Brand wajib dipilih'),
	description: z.string().trim().max(500, 'Deskripsi maksimal 500 karakter')
}) satisfies z.ZodType<ProductUpdateInput>;
