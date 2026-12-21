import type { Result } from '$lib/shared/domain/types/result';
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
} from './material.entity';

export interface MaterialRepository {
	// Products (Produk Induk)
	listProducts(params?: ProductListParams): Promise<Result<ProductListResult>>;
	lookupProducts(search?: string): Promise<Result<ProductLookupItem[]>>;
	getProduct(id: string): Promise<Result<ProductDetail>>;
	createProduct(input: ProductFormInput): Promise<Result<ProductDetail>>;
	updateProduct(id: string, input: ProductUpdateInput): Promise<Result<ProductSummary>>;
	updateProductStatus(id: string, status: MaterialStatus): Promise<Result<ProductSummary>>;
	deleteProduct(id: string): Promise<Result<void>>;

	// Materials (Varian SKU)
	listMaterials(params?: MaterialListParams): Promise<Result<MaterialListResult>>;
	getMaterial(id: string): Promise<Result<MaterialVariant>>;
	createMaterial(input: MaterialVariantFormInput): Promise<Result<MaterialVariant>>;
	updateMaterial(id: string, input: MaterialVariantFormInput): Promise<Result<MaterialVariant>>;
	updateMaterialStatus(id: string, status: MaterialStatus): Promise<Result<MaterialVariant>>;
	deleteMaterial(id: string): Promise<Result<void>>;
	updateMaterialConversions(
		id: string,
		conversions: MaterialConversionInput[]
	): Promise<Result<MaterialConversion[]>>;
}
