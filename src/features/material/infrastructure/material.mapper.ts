import type {
	MaterialConversion,
	MaterialConversionInput,
	MaterialVariant,
	MaterialVariantFormInput,
	ProductDetail,
	ProductFormInput,
	ProductLookupItem,
	ProductSummary,
	ProductUpdateInput
} from '../domain/material.entity';
import type {
	CreateProductRequestDto,
	MaterialConversionDto,
	MaterialConversionRequestDto,
	MaterialVariantDto,
	ProductDetailDto,
	ProductLookupDto,
	ProductSummaryDto,
	UpdateProductRequestDto,
	UpsertMaterialVariantRequestDto
} from './material.dto';

export function mapMaterialConversionDtoToEntity(dto: MaterialConversionDto): MaterialConversion {
	return {
		id: dto.id,
		uomId: dto.uom_id,
		uomName: dto.uom_name,
		conversionFactor: dto.conversion_factor,
		sellPrice: dto.sell_price ?? null,
		isDefaultPurchase: dto.is_default_purchase,
		isDefaultSales: dto.is_default_sales
	};
}

export function mapMaterialConversionInputToDto(
	input: MaterialConversionInput
): MaterialConversionRequestDto {
	return {
		uom_id: input.uomId,
		conversion_factor: input.conversionFactor,
		sell_price: input.sellPrice ?? null,
		is_default_purchase: input.isDefaultPurchase,
		is_default_sales: input.isDefaultSales
	};
}

export function mapProductSummaryDtoToEntity(dto: ProductSummaryDto): ProductSummary {
	return {
		id: dto.id,
		name: dto.name,
		categoryId: dto.category_id,
		categoryName: dto.category_name,
		brandId: dto.brand_id,
		brandName: dto.brand_name,
		description: dto.description ?? null,
		variantCount: dto.variant_count,
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapProductLookupDtoToEntity(dto: ProductLookupDto): ProductLookupItem {
	return {
		id: dto.id,
		name: dto.name,
		categoryName: dto.category_name,
		brandName: dto.brand_name
	};
}

export function mapMaterialVariantDtoToEntity(dto: MaterialVariantDto): MaterialVariant {
	return {
		id: dto.id,
		productId: dto.product_id,
		productName: dto.product_name,
		categoryId: dto.category_id,
		categoryName: dto.category_name,
		brandId: dto.brand_id,
		brandName: dto.brand_name,
		sku: dto.sku,
		variantName: dto.variant_name,
		baseUomId: dto.base_uom_id,
		baseUomName: dto.base_uom_name,
		baseSellPrice: dto.base_sell_price,
		minStock: dto.min_stock,
		hasStockOrTransaction: dto.has_stock_or_transaction ?? false,
		conversions: (dto.conversions ?? []).map(mapMaterialConversionDtoToEntity),
		status: dto.status,
		createdAt: new Date(dto.created_at),
		updatedAt: new Date(dto.updated_at)
	};
}

export function mapProductDetailDtoToEntity(dto: ProductDetailDto): ProductDetail {
	return {
		...mapProductSummaryDtoToEntity(dto),
		variants: dto.variants.map(mapMaterialVariantDtoToEntity)
	};
}

export function mapProductFormInputToDto(input: ProductFormInput): CreateProductRequestDto {
	return {
		name: input.name.trim(),
		category_id: input.categoryId,
		brand_id: input.brandId,
		description: input.description.trim() || null,
		variants: input.variants.map((variant) => ({
			sku: variant.sku.trim(),
			variant_name: variant.variantName.trim(),
			base_uom_id: variant.baseUomId,
			base_sell_price: variant.baseSellPrice,
			min_stock: variant.minStock
		}))
	};
}

export function mapProductUpdateInputToDto(input: ProductUpdateInput): UpdateProductRequestDto {
	return {
		name: input.name.trim(),
		category_id: input.categoryId,
		brand_id: input.brandId,
		description: input.description.trim() || null
	};
}

export function mapMaterialVariantFormInputToDto(
	input: MaterialVariantFormInput
): UpsertMaterialVariantRequestDto {
	return {
		product_id: input.productId,
		sku: input.sku.trim(),
		variant_name: input.variantName.trim(),
		base_uom_id: input.baseUomId,
		base_sell_price: input.baseSellPrice,
		min_stock: input.minStock
	};
}
