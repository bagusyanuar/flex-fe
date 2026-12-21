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
} from '../domain/material.entity';
import type { MaterialRepository } from '../domain/material.repository';

export const materialKeys = {
	all: ['materials'] as const,
	variantLists: () => [...materialKeys.all, 'variants', 'list'] as const,
	variantList: (params: MaterialListParams) => [...materialKeys.variantLists(), params] as const,
	variantDetails: () => [...materialKeys.all, 'variants', 'detail'] as const,
	variantDetail: (id: string) => [...materialKeys.variantDetails(), id] as const,
	productLists: () => [...materialKeys.all, 'products', 'list'] as const,
	productList: (params: ProductListParams) => [...materialKeys.productLists(), params] as const,
	productLookups: () => [...materialKeys.all, 'products', 'lookup'] as const,
	productLookup: (search?: string) => [...materialKeys.productLookups(), search ?? ''] as const,
	productDetails: () => [...materialKeys.all, 'products', 'detail'] as const,
	productDetail: (id: string) => [...materialKeys.productDetails(), id] as const
};

export class MaterialUseCases {
	constructor(private readonly repository: MaterialRepository) {}

	listProducts(params?: ProductListParams): Promise<Result<ProductListResult>> {
		return this.repository.listProducts(params);
	}

	lookupProducts(search?: string): Promise<Result<ProductLookupItem[]>> {
		return this.repository.lookupProducts(search);
	}

	getProduct(id: string): Promise<Result<ProductDetail>> {
		return this.repository.getProduct(id);
	}

	createProduct(input: ProductFormInput): Promise<Result<ProductDetail>> {
		return this.repository.createProduct({
			...input,
			name: input.name.trim(),
			description: input.description.trim(),
			variants: input.variants.map((variant) => ({
				...variant,
				sku: variant.sku.trim().toUpperCase(),
				variantName: variant.variantName.trim()
			}))
		});
	}

	updateProduct(id: string, input: ProductUpdateInput): Promise<Result<ProductSummary>> {
		return this.repository.updateProduct(id, {
			...input,
			name: input.name.trim(),
			description: input.description.trim()
		});
	}

	updateProductStatus(id: string, status: MaterialStatus): Promise<Result<ProductSummary>> {
		return this.repository.updateProductStatus(id, status);
	}

	deleteProduct(id: string): Promise<Result<void>> {
		return this.repository.deleteProduct(id);
	}

	listMaterials(params?: MaterialListParams): Promise<Result<MaterialListResult>> {
		return this.repository.listMaterials(params);
	}

	getMaterial(id: string): Promise<Result<MaterialVariant>> {
		return this.repository.getMaterial(id);
	}

	createMaterial(input: MaterialVariantFormInput): Promise<Result<MaterialVariant>> {
		return this.repository.createMaterial({
			...input,
			sku: input.sku.trim().toUpperCase(),
			variantName: input.variantName.trim()
		});
	}

	updateMaterial(id: string, input: MaterialVariantFormInput): Promise<Result<MaterialVariant>> {
		return this.repository.updateMaterial(id, {
			...input,
			sku: input.sku.trim().toUpperCase(),
			variantName: input.variantName.trim()
		});
	}

	updateMaterialStatus(id: string, status: MaterialStatus): Promise<Result<MaterialVariant>> {
		return this.repository.updateMaterialStatus(id, status);
	}

	deleteMaterial(id: string): Promise<Result<void>> {
		return this.repository.deleteMaterial(id);
	}

	updateMaterialConversions(
		id: string,
		conversions: MaterialConversionInput[]
	): Promise<Result<MaterialConversion[]>> {
		return this.repository.updateMaterialConversions(id, conversions);
	}
}
