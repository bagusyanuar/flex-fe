import { describe, expect, it } from 'vitest';
import { AppError, err, ok } from '$lib/shared/domain/types/result';
import { MaterialUseCases } from './material.usecases';
import type { MaterialRepository } from '../domain/material.repository';
import type {
	MaterialConversion,
	MaterialVariant,
	ProductDetail,
	ProductSummary
} from '../domain/material.entity';

function createFakeRepository(overrides: Partial<MaterialRepository> = {}): MaterialRepository {
	const stubProduct: ProductSummary = {
		id: 'prod-1',
		name: 'Flexi Frontlit 280gsm',
		categoryId: 'cat-1',
		categoryName: 'Flexi',
		brandId: 'brand-1',
		brandName: 'China',
		description: null,
		variantCount: 1,
		status: 'ACTIVE',
		createdAt: new Date(),
		updatedAt: new Date()
	};

	const stubVariant: MaterialVariant = {
		id: 'var-1',
		productId: 'prod-1',
		productName: 'Flexi Frontlit 280gsm',
		categoryId: 'cat-1',
		categoryName: 'Flexi',
		brandId: 'brand-1',
		brandName: 'China',
		sku: 'FLX280-320X70',
		variantName: '3.2m x 70m',
		baseUomId: 'uom-roll',
		baseUomName: 'Roll',
		baseSellPrice: 1780000,
		minStock: 5,
		hasStockOrTransaction: false,
		conversions: [],
		status: 'ACTIVE',
		createdAt: new Date(),
		updatedAt: new Date()
	};

	const stubDetail: ProductDetail = {
		...stubProduct,
		variants: [stubVariant]
	};

	return {
		listProducts: () =>
			Promise.resolve(
				ok({
					items: [stubProduct],
					meta: { page: 1, perPage: 10, totalData: 1, totalPages: 1 }
				})
			),
		lookupProducts: () => Promise.resolve(ok([])),
		getProduct: () => Promise.resolve(ok(stubDetail)),
		createProduct: () => Promise.resolve(ok(stubDetail)),
		updateProduct: () => Promise.resolve(ok(stubProduct)),
		updateProductStatus: () => Promise.resolve(ok(stubProduct)),
		deleteProduct: () => Promise.resolve(ok(undefined)),
		listMaterials: () =>
			Promise.resolve(
				ok({
					items: [stubVariant],
					meta: { page: 1, perPage: 10, totalData: 1, totalPages: 1 }
				})
			),
		getMaterial: () => Promise.resolve(ok(stubVariant)),
		createMaterial: () => Promise.resolve(ok(stubVariant)),
		updateMaterial: () => Promise.resolve(ok(stubVariant)),
		updateMaterialStatus: () => Promise.resolve(ok(stubVariant)),
		deleteMaterial: () => Promise.resolve(ok(undefined)),
		updateMaterialConversions: () => Promise.resolve(ok([] as MaterialConversion[])),
		...overrides
	};
}

describe('MaterialUseCases', () => {
	it('normalizes variant SKU on createProduct', async () => {
		let capturedName = '';
		let capturedSku = '';

		const repo = createFakeRepository({
			createProduct: (input) => {
				capturedName = input.name;
				capturedSku = input.variants[0].sku;
				return Promise.resolve(
					ok({
						id: 'prod-1',
						name: input.name,
						categoryId: input.categoryId,
						categoryName: 'Flexi',
						brandId: input.brandId,
						brandName: 'China',
						description: input.description || null,
						variantCount: 1,
						status: 'ACTIVE',
						createdAt: new Date(),
						updatedAt: new Date(),
						variants: []
					})
				);
			}
		});

		const useCases = new MaterialUseCases(repo);
		const result = await useCases.createProduct({
			name: ' Flexi Frontlit ',
			categoryId: 'cat-1',
			brandId: 'brand-1',
			description: ' desc ',
			variants: [
				{
					sku: ' flx280-220 ',
					variantName: ' 2.2m ',
					baseUomId: 'uom-roll',
					baseSellPrice: 1200000,
					minStock: 5
				}
			]
		});

		expect(result.ok).toBe(true);
		expect(capturedName).toBe('Flexi Frontlit');
		expect(capturedSku).toBe('FLX280-220');
	});

	it('propagates repository error Result on deleteMaterial failure', async () => {
		const repo = createFakeRepository({
			deleteMaterial: () =>
				Promise.resolve(err(new AppError('Sudah ada transaksi', 'CONFLICT', 409)))
		});

		const useCases = new MaterialUseCases(repo);
		const result = await useCases.deleteMaterial('var-1');

		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.code).toBe('CONFLICT');
		}
	});
});
