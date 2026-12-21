import type { ListParams, PaginatedResult } from '$lib/shared/domain/types/pagination';

export type MaterialStatus = 'ACTIVE' | 'INACTIVE';

export interface MaterialConversion {
	id: string;
	uomId: string;
	uomName: string;
	conversionFactor: number;
	sellPrice: number | null;
	isDefaultPurchase: boolean;
	isDefaultSales: boolean;
}

export interface MaterialConversionInput {
	uomId: string;
	conversionFactor: number;
	sellPrice: number | null;
	isDefaultPurchase: boolean;
	isDefaultSales: boolean;
}

export interface ProductSummary {
	id: string;
	name: string;
	categoryId: string;
	categoryName: string;
	brandId: string;
	brandName: string;
	description: string | null;
	variantCount: number;
	status: MaterialStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface ProductLookupItem {
	id: string;
	name: string;
	categoryName: string;
	brandName: string;
}

export interface MaterialVariant {
	id: string;
	productId: string;
	productName: string;
	categoryId: string;
	categoryName: string;
	brandId: string;
	brandName: string;
	sku: string;
	variantName: string;
	baseUomId: string;
	baseUomName: string;
	baseSellPrice: number;
	minStock: number;
	hasStockOrTransaction: boolean;
	conversions: MaterialConversion[];
	status: MaterialStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface ProductDetail extends ProductSummary {
	variants: MaterialVariant[];
}

export interface MaterialVariantFormInput {
	productId: string;
	sku: string;
	variantName: string;
	baseUomId: string;
	baseSellPrice: number;
	minStock: number;
	conversions: MaterialConversionInput[];
}

export interface ProductInitialVariantInput {
	sku: string;
	variantName: string;
	baseUomId: string;
	baseSellPrice: number;
	minStock: number;
}

export interface ProductFormInput {
	name: string;
	categoryId: string;
	brandId: string;
	description: string;
	variants: ProductInitialVariantInput[];
}

export interface ProductUpdateInput {
	name: string;
	categoryId: string;
	brandId: string;
	description: string;
}

export interface ProductListParams extends ListParams<'name' | 'created_at'> {
	status?: MaterialStatus | 'ALL';
	categoryId?: string;
	brandId?: string;
}

export interface MaterialListParams extends ListParams<'sku' | 'variant_name' | 'created_at'> {
	status?: MaterialStatus | 'ALL';
	categoryId?: string;
	brandId?: string;
	productId?: string;
}

export type ProductListResult = PaginatedResult<ProductSummary>;
export type MaterialListResult = PaginatedResult<MaterialVariant>;
