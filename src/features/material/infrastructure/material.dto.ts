import type { MaterialStatus } from '../domain/material.entity';

export interface MaterialConversionDto {
	id: string;
	uom_id: string;
	uom_name: string;
	conversion_factor: number;
	sell_price?: number | null;
	is_default_purchase: boolean;
	is_default_sales: boolean;
}

export interface MaterialConversionRequestDto {
	uom_id: string;
	conversion_factor: number;
	sell_price: number | null;
	is_default_purchase: boolean;
	is_default_sales: boolean;
}

export interface ProductSummaryDto {
	id: string;
	name: string;
	category_id: string;
	category_name: string;
	brand_id: string;
	brand_name: string;
	description?: string | null;
	variant_count: number;
	status: MaterialStatus;
	created_at: string;
	updated_at: string;
}

export interface ProductLookupDto {
	id: string;
	name: string;
	category_name: string;
	brand_name: string;
}

export interface MaterialVariantDto {
	id: string;
	product_id: string;
	product_name: string;
	category_id: string;
	category_name: string;
	brand_id: string;
	brand_name: string;
	sku: string;
	variant_name: string;
	base_uom_id: string;
	base_uom_name: string;
	base_sell_price: number;
	min_stock: number;
	has_stock_or_transaction?: boolean;
	conversions?: MaterialConversionDto[] | null;
	status: MaterialStatus;
	created_at: string;
	updated_at: string;
}

export interface ProductDetailDto extends ProductSummaryDto {
	variants: MaterialVariantDto[];
}

export interface UpsertMaterialVariantRequestDto {
	product_id: string;
	sku: string;
	variant_name: string;
	base_uom_id: string;
	base_sell_price: number;
	min_stock: number;
}

export interface CreateProductVariantRequestDto {
	sku: string;
	variant_name: string;
	base_uom_id: string;
	base_sell_price: number;
	min_stock: number;
}

export interface CreateProductRequestDto {
	name: string;
	category_id: string;
	brand_id: string;
	description: string | null;
	variants: CreateProductVariantRequestDto[];
}

export interface UpdateProductRequestDto {
	name: string;
	category_id: string;
	brand_id: string;
	description: string | null;
}
