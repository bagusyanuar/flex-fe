import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	MaterialConversion,
	MaterialConversionInput,
	MaterialListParams,
	MaterialListResult,
	MaterialStatus,
	MaterialVariant,
	MaterialVariantFormInput,
	ProductDetail,
	ProductFormInput,
	ProductListParams,
	ProductListResult,
	ProductLookupItem,
	ProductSummary,
	ProductUpdateInput
} from '../domain/material.entity';
import type { MaterialRepository } from '../domain/material.repository';

const MOCK_DELAY_MS = 220;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const CATEGORY_NAMES: Record<string, string> = {
	'30000000-0000-4000-8000-000000000002': 'Flexi & Banner',
	'30000000-0000-4000-8000-000000000003': 'Sticker Vinyl',
	'30000000-0000-4000-8000-000000000005': 'Akrilik Sheet',
	'30000000-0000-4000-8000-000000000006': 'PVC & Impraboard',
	'30000000-0000-4000-8000-000000000008': 'Tinta Eco-Solvent'
};

const BRAND_NAMES: Record<string, string> = {
	'20000000-0000-4000-8000-000000000001': 'Ritrama',
	'20000000-0000-4000-8000-000000000002': 'Oracal',
	'20000000-0000-4000-8000-000000000003': 'Maxdecal',
	'20000000-0000-4000-8000-000000000004': 'Flexi China',
	'20000000-0000-4000-8000-000000000005': 'Flexi Korea'
};

const UOM_NAMES: Record<string, string> = {
	'10000000-0000-4000-8000-000000000001': 'Roll',
	'10000000-0000-4000-8000-000000000002': 'Lembar',
	'10000000-0000-4000-8000-000000000003': 'Dus',
	'10000000-0000-4000-8000-000000000004': 'Box',
	'10000000-0000-4000-8000-000000000005': 'Pack',
	'10000000-0000-4000-8000-000000000006': 'Rim',
	'10000000-0000-4000-8000-000000000007': 'Botol',
	'10000000-0000-4000-8000-000000000008': 'Pcs'
};

const now = new Date();

interface StoredProduct {
	id: string;
	name: string;
	categoryId: string;
	categoryName: string;
	brandId: string;
	brandName: string;
	description: string | null;
	status: MaterialStatus;
	createdAt: Date;
	updatedAt: Date;
}

const INITIAL_PRODUCTS: StoredProduct[] = [
	{
		id: '40000000-0000-4000-8000-000000000001',
		name: 'Flexi Frontlit 280gsm',
		categoryId: '30000000-0000-4000-8000-000000000002',
		categoryName: 'Flexi & Banner',
		brandId: '20000000-0000-4000-8000-000000000004',
		brandName: 'Flexi China',
		description: 'Bahan spanduk outdoor frontlit standar 280gsm untuk cetak solvent/eco-solvent.',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000002',
		name: 'Sticker Vinyl Glossy',
		categoryId: '30000000-0000-4000-8000-000000000003',
		categoryName: 'Sticker Vinyl',
		brandId: '20000000-0000-4000-8000-000000000001',
		brandName: 'Ritrama',
		description: 'Sticker vinyl putih glossy daya rekat tinggi untuk indoor dan outdoor.',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000003',
		name: 'Akrilik Bening Cast',
		categoryId: '30000000-0000-4000-8000-000000000005',
		categoryName: 'Akrilik Sheet',
		brandId: '20000000-0000-4000-8000-000000000003',
		brandName: 'Maxdecal',
		description: 'Lembaran akrilik bening untuk neon box, display, dan laser cutting.',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000004',
		name: 'Tinta Eco-Solvent DX5/i3200 1L',
		categoryId: '30000000-0000-4000-8000-000000000008',
		categoryName: 'Tinta Eco-Solvent',
		brandId: '20000000-0000-4000-8000-000000000005',
		brandName: 'Flexi Korea',
		description: 'Tinta eco-solvent kemasan botol 1000 ml low-odor.',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

const INITIAL_VARIANTS: MaterialVariant[] = [
	{
		id: '50000000-0000-4000-8000-000000000001',
		productId: '40000000-0000-4000-8000-000000000001',
		productName: 'Flexi Frontlit 280gsm',
		categoryId: '30000000-0000-4000-8000-000000000002',
		categoryName: 'Flexi & Banner',
		brandId: '20000000-0000-4000-8000-000000000004',
		brandName: 'Flexi China',
		sku: 'FLX280-220X70',
		variantName: '2.2m × 70m Glossy',
		baseUomId: '10000000-0000-4000-8000-000000000001',
		baseUomName: 'Roll',
		baseSellPrice: 1250000,
		minStock: 10,
		hasStockOrTransaction: true,
		conversions: [
			{
				id: '60000000-0000-4000-8000-000000000001',
				uomId: '10000000-0000-4000-8000-000000000003',
				uomName: 'Dus',
				conversionFactor: 4,
				sellPrice: 4900000,
				isDefaultPurchase: true,
				isDefaultSales: false
			}
		],
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '50000000-0000-4000-8000-000000000002',
		productId: '40000000-0000-4000-8000-000000000001',
		productName: 'Flexi Frontlit 280gsm',
		categoryId: '30000000-0000-4000-8000-000000000002',
		categoryName: 'Flexi & Banner',
		brandId: '20000000-0000-4000-8000-000000000004',
		brandName: 'Flexi China',
		sku: 'FLX280-320X70',
		variantName: '3.2m × 70m Glossy',
		baseUomId: '10000000-0000-4000-8000-000000000001',
		baseUomName: 'Roll',
		baseSellPrice: 1780000,
		minStock: 8,
		hasStockOrTransaction: false,
		conversions: [],
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '50000000-0000-4000-8000-000000000003',
		productId: '40000000-0000-4000-8000-000000000002',
		productName: 'Sticker Vinyl Glossy',
		categoryId: '30000000-0000-4000-8000-000000000003',
		categoryName: 'Sticker Vinyl',
		brandId: '20000000-0000-4000-8000-000000000001',
		brandName: 'Ritrama',
		sku: 'RIT-VNL-106X50',
		variantName: '1.06m × 50m White Glossy',
		baseUomId: '10000000-0000-4000-8000-000000000001',
		baseUomName: 'Roll',
		baseSellPrice: 1450000,
		minStock: 6,
		hasStockOrTransaction: true,
		conversions: [],
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '50000000-0000-4000-8000-000000000004',
		productId: '40000000-0000-4000-8000-000000000003',
		productName: 'Akrilik Bening Cast',
		categoryId: '30000000-0000-4000-8000-000000000005',
		categoryName: 'Akrilik Sheet',
		brandId: '20000000-0000-4000-8000-000000000003',
		brandName: 'Maxdecal',
		sku: 'AKR-CLR-2MM-122X244',
		variantName: '2mm (122 × 244 cm)',
		baseUomId: '10000000-0000-4000-8000-000000000002',
		baseUomName: 'Lembar',
		baseSellPrice: 365000,
		minStock: 20,
		hasStockOrTransaction: false,
		conversions: [
			{
				id: '60000000-0000-4000-8000-000000000002',
				uomId: '10000000-0000-4000-8000-000000000005',
				uomName: 'Pack',
				conversionFactor: 10,
				sellPrice: 3550000,
				isDefaultPurchase: true,
				isDefaultSales: false
			}
		],
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '50000000-0000-4000-8000-000000000005',
		productId: '40000000-0000-4000-8000-000000000004',
		productName: 'Tinta Eco-Solvent DX5/i3200 1L',
		categoryId: '30000000-0000-4000-8000-000000000008',
		categoryName: 'Tinta Eco-Solvent',
		brandId: '20000000-0000-4000-8000-000000000005',
		brandName: 'Flexi Korea',
		sku: 'INK-ECO-C-1000',
		variantName: 'Cyan 1000 ml',
		baseUomId: '10000000-0000-4000-8000-000000000007',
		baseUomName: 'Botol',
		baseSellPrice: 325000,
		minStock: 12,
		hasStockOrTransaction: false,
		conversions: [
			{
				id: '60000000-0000-4000-8000-000000000003',
				uomId: '10000000-0000-4000-8000-000000000004',
				uomName: 'Box',
				conversionFactor: 12,
				sellPrice: 3780000,
				isDefaultPurchase: true,
				isDefaultSales: false
			}
		],
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '50000000-0000-4000-8000-000000000006',
		productId: '40000000-0000-4000-8000-000000000004',
		productName: 'Tinta Eco-Solvent DX5/i3200 1L',
		categoryId: '30000000-0000-4000-8000-000000000008',
		categoryName: 'Tinta Eco-Solvent',
		brandId: '20000000-0000-4000-8000-000000000005',
		brandName: 'Flexi Korea',
		sku: 'INK-ECO-K-1000',
		variantName: 'Black 1000 ml',
		baseUomId: '10000000-0000-4000-8000-000000000007',
		baseUomName: 'Botol',
		baseSellPrice: 325000,
		minStock: 12,
		hasStockOrTransaction: false,
		conversions: [],
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockMaterialRepository implements MaterialRepository {
	private products: StoredProduct[] = structuredClone(INITIAL_PRODUCTS);
	private variants: MaterialVariant[] = structuredClone(INITIAL_VARIANTS);

	private toProductSummary(product: StoredProduct): ProductSummary {
		const variantCount = this.variants.filter((v) => v.productId === product.id).length;
		return {
			...product,
			variantCount
		};
	}

	async listProducts(params: ProductListParams = {}): Promise<Result<ProductListResult>> {
		await sleep(MOCK_DELAY_MS);
		const page = params.page ?? 1;
		const perPage = params.perPage ?? 10;
		const search = params.search?.trim().toLowerCase() ?? '';

		let filtered = this.products.map((p) => this.toProductSummary(p));

		if (params.status && params.status !== 'ALL') {
			filtered = filtered.filter((p) => p.status === params.status);
		}
		if (params.categoryId) {
			filtered = filtered.filter((p) => p.categoryId === params.categoryId);
		}
		if (params.brandId) {
			filtered = filtered.filter((p) => p.brandId === params.brandId);
		}
		if (search) {
			filtered = filtered.filter(
				(p) =>
					p.name.toLowerCase().includes(search) ||
					p.categoryName.toLowerCase().includes(search) ||
					p.brandName.toLowerCase().includes(search)
			);
		}

		const totalData = filtered.length;
		const totalPages = Math.max(1, Math.ceil(totalData / perPage));
		const safePage = Math.min(page, totalPages);
		const start = (safePage - 1) * perPage;

		return ok({
			items: filtered.slice(start, start + perPage),
			meta: {
				page: safePage,
				perPage,
				totalData,
				totalPages: totalData === 0 ? 0 : totalPages
			}
		});
	}

	async lookupProducts(search = ''): Promise<Result<ProductLookupItem[]>> {
		await sleep(100);
		const q = search.trim().toLowerCase();
		const active = this.products.filter((p) => p.status === 'ACTIVE');
		const matched = q ? active.filter((p) => p.name.toLowerCase().includes(q)) : active;

		return ok(
			matched.map((p) => ({
				id: p.id,
				name: p.name,
				categoryName: p.categoryName,
				brandName: p.brandName
			}))
		);
	}

	async getProduct(id: string): Promise<Result<ProductDetail>> {
		await sleep(MOCK_DELAY_MS);
		const product = this.products.find((p) => p.id === id);
		if (!product) {
			return err(new AppError('Produk induk tidak ditemukan', 'NOT_FOUND', 404));
		}
		return ok({
			...this.toProductSummary(product),
			variants: this.variants.filter((v) => v.productId === id)
		});
	}

	async createProduct(input: ProductFormInput): Promise<Result<ProductDetail>> {
		await sleep(MOCK_DELAY_MS);
		const normalizedName = input.name.trim().toLowerCase();
		if (this.products.some((p) => p.name.toLowerCase() === normalizedName)) {
			return err(new AppError('Nama produk sudah digunakan', 'CONFLICT', 409));
		}

		const skus = input.variants.map((v) => v.sku.trim().toLowerCase());
		if (new Set(skus).size !== skus.length) {
			return err(new AppError('Terdapat SKU duplikat pada daftar varian', 'VALIDATION_ERROR', 422));
		}
		for (const sku of skus) {
			if (this.variants.some((v) => v.sku.toLowerCase() === sku)) {
				return err(new AppError(`SKU "${sku.toUpperCase()}" sudah digunakan`, 'CONFLICT', 409));
			}
		}

		const timestamp = new Date();
		const productId = crypto.randomUUID();
		const categoryName = CATEGORY_NAMES[input.categoryId] ?? 'Kategori';
		const brandName = BRAND_NAMES[input.brandId] ?? 'Brand';

		const newProduct: StoredProduct = {
			id: productId,
			name: input.name.trim(),
			categoryId: input.categoryId,
			categoryName,
			brandId: input.brandId,
			brandName,
			description: input.description.trim() || null,
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		};
		this.products.unshift(newProduct);

		const createdVariants: MaterialVariant[] = input.variants.map((variant) => ({
			id: crypto.randomUUID(),
			productId,
			productName: newProduct.name,
			categoryId: newProduct.categoryId,
			categoryName: newProduct.categoryName,
			brandId: newProduct.brandId,
			brandName: newProduct.brandName,
			sku: variant.sku.trim().toUpperCase(),
			variantName: variant.variantName.trim(),
			baseUomId: variant.baseUomId,
			baseUomName: UOM_NAMES[variant.baseUomId] ?? 'Satuan',
			baseSellPrice: variant.baseSellPrice,
			minStock: variant.minStock,
			hasStockOrTransaction: false,
			conversions: [],
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		}));

		this.variants.unshift(...createdVariants);

		return ok({
			...this.toProductSummary(newProduct),
			variants: createdVariants
		});
	}

	async updateProduct(id: string, input: ProductUpdateInput): Promise<Result<ProductSummary>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.products.findIndex((p) => p.id === id);
		if (index === -1) {
			return err(new AppError('Produk induk tidak ditemukan', 'NOT_FOUND', 404));
		}

		const normalizedName = input.name.trim().toLowerCase();
		if (this.products.some((p) => p.id !== id && p.name.toLowerCase() === normalizedName)) {
			return err(new AppError('Nama produk sudah digunakan', 'CONFLICT', 409));
		}

		const current = this.products[index];
		const categoryName = CATEGORY_NAMES[input.categoryId] ?? current.categoryName;
		const brandName = BRAND_NAMES[input.brandId] ?? current.brandName;

		const updated: StoredProduct = {
			...current,
			name: input.name.trim(),
			categoryId: input.categoryId,
			categoryName,
			brandId: input.brandId,
			brandName,
			description: input.description.trim() || null,
			updatedAt: new Date()
		};
		this.products[index] = updated;

		this.variants = this.variants.map((v) =>
			v.productId === id
				? {
						...v,
						productName: updated.name,
						categoryId: updated.categoryId,
						categoryName: updated.categoryName,
						brandId: updated.brandId,
						brandName: updated.brandName
					}
				: v
		);

		return ok(this.toProductSummary(updated));
	}

	async updateProductStatus(id: string, status: MaterialStatus): Promise<Result<ProductSummary>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.products.findIndex((p) => p.id === id);
		if (index === -1) {
			return err(new AppError('Produk induk tidak ditemukan', 'NOT_FOUND', 404));
		}
		this.products[index] = {
			...this.products[index],
			status,
			updatedAt: new Date()
		};
		return ok(this.toProductSummary(this.products[index]));
	}

	async deleteProduct(id: string): Promise<Result<void>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.products.findIndex((p) => p.id === id);
		if (index === -1) {
			return err(new AppError('Produk induk tidak ditemukan', 'NOT_FOUND', 404));
		}
		if (this.variants.some((v) => v.productId === id)) {
			return err(
				new AppError(
					'Produk induk tidak dapat dihapus karena masih memiliki varian SKU',
					'CONFLICT',
					409
				)
			);
		}
		this.products.splice(index, 1);
		return ok(undefined);
	}

	async listMaterials(params: MaterialListParams = {}): Promise<Result<MaterialListResult>> {
		await sleep(MOCK_DELAY_MS);
		const page = params.page ?? 1;
		const perPage = params.perPage ?? 10;
		const search = params.search?.trim().toLowerCase() ?? '';

		let filtered = this.variants;

		if (params.status && params.status !== 'ALL') {
			filtered = filtered.filter((v) => v.status === params.status);
		}
		if (params.categoryId) {
			filtered = filtered.filter((v) => v.categoryId === params.categoryId);
		}
		if (params.brandId) {
			filtered = filtered.filter((v) => v.brandId === params.brandId);
		}
		if (params.productId) {
			filtered = filtered.filter((v) => v.productId === params.productId);
		}
		if (search) {
			filtered = filtered.filter(
				(v) =>
					v.sku.toLowerCase().includes(search) ||
					v.variantName.toLowerCase().includes(search) ||
					v.productName.toLowerCase().includes(search)
			);
		}

		const totalData = filtered.length;
		const totalPages = Math.max(1, Math.ceil(totalData / perPage));
		const safePage = Math.min(page, totalPages);
		const start = (safePage - 1) * perPage;

		return ok({
			items: filtered.slice(start, start + perPage),
			meta: {
				page: safePage,
				perPage,
				totalData,
				totalPages: totalData === 0 ? 0 : totalPages
			}
		});
	}

	async getMaterial(id: string): Promise<Result<MaterialVariant>> {
		await sleep(MOCK_DELAY_MS);
		const variant = this.variants.find((v) => v.id === id);
		if (!variant) {
			return err(new AppError('Varian SKU tidak ditemukan', 'NOT_FOUND', 404));
		}
		return ok(variant);
	}

	async createMaterial(input: MaterialVariantFormInput): Promise<Result<MaterialVariant>> {
		await sleep(MOCK_DELAY_MS);
		const product = this.products.find((p) => p.id === input.productId);
		if (!product) {
			return err(new AppError('Produk induk tidak ditemukan', 'NOT_FOUND', 404));
		}

		const normalizedSku = input.sku.trim().toLowerCase();
		if (this.variants.some((v) => v.sku.toLowerCase() === normalizedSku)) {
			return err(new AppError('SKU sudah digunakan oleh varian lain', 'CONFLICT', 409));
		}

		const timestamp = new Date();
		const created: MaterialVariant = {
			id: crypto.randomUUID(),
			productId: product.id,
			productName: product.name,
			categoryId: product.categoryId,
			categoryName: product.categoryName,
			brandId: product.brandId,
			brandName: product.brandName,
			sku: input.sku.trim().toUpperCase(),
			variantName: input.variantName.trim(),
			baseUomId: input.baseUomId,
			baseUomName: UOM_NAMES[input.baseUomId] ?? 'Satuan',
			baseSellPrice: input.baseSellPrice,
			minStock: input.minStock,
			hasStockOrTransaction: false,
			conversions: input.conversions.map((conv) => ({
				id: crypto.randomUUID(),
				uomId: conv.uomId,
				uomName: UOM_NAMES[conv.uomId] ?? 'Satuan',
				conversionFactor: conv.conversionFactor,
				sellPrice: conv.sellPrice,
				isDefaultPurchase: conv.isDefaultPurchase,
				isDefaultSales: conv.isDefaultSales
			})),
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		};

		this.variants.unshift(created);
		return ok(created);
	}

	async updateMaterial(
		id: string,
		input: MaterialVariantFormInput
	): Promise<Result<MaterialVariant>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.variants.findIndex((v) => v.id === id);
		if (index === -1) {
			return err(new AppError('Varian SKU tidak ditemukan', 'NOT_FOUND', 404));
		}

		const current = this.variants[index];
		const normalizedSku = input.sku.trim().toLowerCase();
		if (this.variants.some((v) => v.id !== id && v.sku.toLowerCase() === normalizedSku)) {
			return err(new AppError('SKU sudah digunakan oleh varian lain', 'CONFLICT', 409));
		}

		const updated: MaterialVariant = {
			...current,
			sku: input.sku.trim().toUpperCase(),
			variantName: input.variantName.trim(),
			baseUomId: current.hasStockOrTransaction ? current.baseUomId : input.baseUomId,
			baseUomName: current.hasStockOrTransaction
				? current.baseUomName
				: (UOM_NAMES[input.baseUomId] ?? current.baseUomName),
			baseSellPrice: input.baseSellPrice,
			minStock: input.minStock,
			conversions: input.conversions.map((conv) => ({
				id: crypto.randomUUID(),
				uomId: conv.uomId,
				uomName: UOM_NAMES[conv.uomId] ?? 'Satuan',
				conversionFactor: conv.conversionFactor,
				sellPrice: conv.sellPrice,
				isDefaultPurchase: conv.isDefaultPurchase,
				isDefaultSales: conv.isDefaultSales
			})),
			updatedAt: new Date()
		};

		this.variants[index] = updated;
		return ok(updated);
	}

	async updateMaterialStatus(id: string, status: MaterialStatus): Promise<Result<MaterialVariant>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.variants.findIndex((v) => v.id === id);
		if (index === -1) {
			return err(new AppError('Varian SKU tidak ditemukan', 'NOT_FOUND', 404));
		}
		this.variants[index] = {
			...this.variants[index],
			status,
			updatedAt: new Date()
		};
		return ok(this.variants[index]);
	}

	async deleteMaterial(id: string): Promise<Result<void>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.variants.findIndex((v) => v.id === id);
		if (index === -1) {
			return err(new AppError('Varian SKU tidak ditemukan', 'NOT_FOUND', 404));
		}
		if (this.variants[index].hasStockOrTransaction) {
			return err(
				new AppError(
					'Varian SKU tidak dapat dihapus karena sudah memiliki stok atau transaksi',
					'CONFLICT',
					409
				)
			);
		}
		this.variants.splice(index, 1);
		return ok(undefined);
	}

	async updateMaterialConversions(
		id: string,
		conversions: MaterialConversionInput[]
	): Promise<Result<MaterialConversion[]>> {
		await sleep(MOCK_DELAY_MS);
		const index = this.variants.findIndex((v) => v.id === id);
		if (index === -1) {
			return err(new AppError('Varian SKU tidak ditemukan', 'NOT_FOUND', 404));
		}
		const mapped: MaterialConversion[] = conversions.map((conv) => ({
			id: crypto.randomUUID(),
			uomId: conv.uomId,
			uomName: UOM_NAMES[conv.uomId] ?? 'Satuan',
			conversionFactor: conv.conversionFactor,
			sellPrice: conv.sellPrice,
			isDefaultPurchase: conv.isDefaultPurchase,
			isDefaultSales: conv.isDefaultSales
		}));
		this.variants[index] = {
			...this.variants[index],
			conversions: mapped,
			updatedAt: new Date()
		};
		return ok(mapped);
	}
}

export const mockMaterialRepository = new MockMaterialRepository();
