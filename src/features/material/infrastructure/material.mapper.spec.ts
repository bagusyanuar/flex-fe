import { describe, expect, it } from 'vitest';
import {
	mapMaterialConversionInputToDto,
	mapMaterialVariantDtoToEntity,
	mapMaterialVariantFormInputToDto,
	mapProductDetailDtoToEntity,
	mapProductFormInputToDto,
	mapProductSummaryDtoToEntity
} from './material.mapper';
import type { MaterialVariantDto, ProductDetailDto, ProductSummaryDto } from './material.dto';

describe('material.mapper', () => {
	const nowIso = '2026-12-21T06:00:00.000Z';

	const sampleSummaryDto: ProductSummaryDto = {
		id: 'prod-1',
		name: 'Flexi Frontlit 280gsm',
		category_id: 'cat-1',
		category_name: 'Flexi & Banner',
		brand_id: 'brand-1',
		brand_name: 'Flexi China',
		description: 'Bahan spanduk outdoor',
		variant_count: 2,
		status: 'ACTIVE',
		created_at: nowIso,
		updated_at: nowIso
	};

	const sampleVariantDto: MaterialVariantDto = {
		id: 'var-1',
		product_id: 'prod-1',
		product_name: 'Flexi Frontlit 280gsm',
		category_id: 'cat-1',
		category_name: 'Flexi & Banner',
		brand_id: 'brand-1',
		brand_name: 'Flexi China',
		sku: 'FLX280-320X70',
		variant_name: '3.2m x 70m Glossy',
		base_uom_id: 'uom-roll',
		base_uom_name: 'Roll',
		base_sell_price: 1780000,
		min_stock: 8,
		has_stock_or_transaction: true,
		conversions: [
			{
				id: 'conv-1',
				uom_id: 'uom-dus',
				uom_name: 'Dus',
				conversion_factor: 4,
				sell_price: 6900000,
				is_default_purchase: true,
				is_default_sales: false
			}
		],
		status: 'ACTIVE',
		created_at: nowIso,
		updated_at: nowIso
	};

	it('maps ProductSummaryDto to ProductSummary entity', () => {
		const entity = mapProductSummaryDtoToEntity(sampleSummaryDto);
		expect(entity.id).toBe('prod-1');
		expect(entity.variantCount).toBe(2);
		expect(entity.createdAt).toBeInstanceOf(Date);
	});

	it('maps MaterialVariantDto including conversions to entity', () => {
		const entity = mapMaterialVariantDtoToEntity(sampleVariantDto);
		expect(entity.sku).toBe('FLX280-320X70');
		expect(entity.hasStockOrTransaction).toBe(true);
		expect(entity.conversions).toHaveLength(1);
		expect(entity.conversions[0].isDefaultPurchase).toBe(true);
	});

	it('maps ProductDetailDto with nested variants', () => {
		const detailDto: ProductDetailDto = {
			...sampleSummaryDto,
			variants: [sampleVariantDto]
		};
		const detail = mapProductDetailDtoToEntity(detailDto);
		expect(detail.variants).toHaveLength(1);
		expect(detail.variants[0].sku).toBe('FLX280-320X70');
	});

	it('maps ProductFormInput and MaterialVariantFormInput to request DTOs', () => {
		const productDto = mapProductFormInputToDto({
			name: ' Test Product ',
			categoryId: 'cat-1',
			brandId: 'brand-1',
			description: '  ',
			variants: [
				{
					sku: ' TEST-01 ',
					variantName: ' A3+ ',
					baseUomId: 'uom-lembar',
					baseSellPrice: 1500,
					minStock: 100
				}
			]
		});
		expect(productDto.name).toBe('Test Product');
		expect(productDto.description).toBeNull();
		expect(productDto.variants[0].sku).toBe('TEST-01');

		const variantDto = mapMaterialVariantFormInputToDto({
			productId: 'prod-1',
			sku: ' SKU-1 ',
			variantName: ' Varian 1 ',
			baseUomId: 'uom-roll',
			baseSellPrice: 100000,
			minStock: 5,
			conversions: []
		});
		expect(variantDto.product_id).toBe('prod-1');
		expect(variantDto.sku).toBe('SKU-1');

		const convDto = mapMaterialConversionInputToDto({
			uomId: 'uom-dus',
			conversionFactor: 4,
			sellPrice: null,
			isDefaultPurchase: true,
			isDefaultSales: false
		});
		expect(convDto.uom_id).toBe('uom-dus');
		expect(convDto.sell_price).toBeNull();
	});
});
