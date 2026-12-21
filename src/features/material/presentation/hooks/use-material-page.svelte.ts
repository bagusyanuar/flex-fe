import { untrack } from 'svelte';
import {
	createMutation,
	createQuery,
	keepPreviousData,
	useQueryClient
} from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { brandKeys } from '$features/brand/application/brand.usecases';
import { brandUseCases } from '$features/brand/infrastructure/brand.container';
import { categoryKeys } from '$features/category/application/category.usecases';
import { categoryUseCases } from '$features/category/infrastructure/category.container';
import { materialKeys } from '../../application/material.usecases';
import type {
	MaterialListParams,
	MaterialStatus,
	MaterialVariant,
	ProductListParams,
	ProductSummary
} from '../../domain/material.entity';
import { materialUseCases } from '../../infrastructure/material.container';

const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 10;

export type MaterialCatalogTab = 'variants' | 'products';

export type MaterialDeleteTarget =
	{ kind: 'variant'; item: MaterialVariant } | { kind: 'product'; item: ProductSummary };

export function useMaterialPage() {
	const queryClient = useQueryClient();

	let activeTab = $state<MaterialCatalogTab>('variants');

	// Variant tab filters & pagination
	let variantSearchInput = $state('');
	let debouncedVariantSearch = $state('');
	let variantStatusFilter = $state<MaterialStatus | 'ALL'>('ALL');
	let variantCategoryFilter = $state('');
	let variantBrandFilter = $state('');
	let variantPage = $state(1);

	// Product tab filters & pagination
	let productSearchInput = $state('');
	let debouncedProductSearch = $state('');
	let productStatusFilter = $state<MaterialStatus | 'ALL'>('ALL');
	let productCategoryFilter = $state('');
	let productBrandFilter = $state('');
	let productPage = $state(1);

	// Modals & dialogs
	let variantModalOpen = $state(false);
	let editingVariant = $state<MaterialVariant | null>(null);
	let presetProductIdForVariant = $state<string | null>(null);

	let productFormOpen = $state(false);
	let editingProduct = $state<ProductSummary | null>(null);

	let productDetailOpen = $state(false);
	let detailProductId = $state<string | null>(null);

	let deleteOpen = $state(false);
	let deleteTarget = $state<MaterialDeleteTarget | null>(null);

	$effect(() => {
		const value = variantSearchInput;
		const timer = setTimeout(() => {
			debouncedVariantSearch = value;
		}, SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		const value = productSearchInput;
		const timer = setTimeout(() => {
			debouncedProductSearch = value;
		}, SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		void debouncedVariantSearch;
		void variantStatusFilter;
		void variantCategoryFilter;
		void variantBrandFilter;
		untrack(() => {
			if (variantPage !== 1) variantPage = 1;
		});
	});

	$effect(() => {
		void debouncedProductSearch;
		void productStatusFilter;
		void productCategoryFilter;
		void productBrandFilter;
		untrack(() => {
			if (productPage !== 1) productPage = 1;
		});
	});

	const variantListParams = $derived<MaterialListParams>({
		page: variantPage,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedVariantSearch.trim() || undefined,
		status: variantStatusFilter,
		categoryId: variantCategoryFilter || undefined,
		brandId: variantBrandFilter || undefined
	});

	const productListParams = $derived<ProductListParams>({
		page: productPage,
		perPage: DEFAULT_PER_PAGE,
		search: debouncedProductSearch.trim() || undefined,
		status: productStatusFilter,
		categoryId: productCategoryFilter || undefined,
		brandId: productBrandFilter || undefined
	});

	const variantsQuery = createQuery(() => ({
		queryKey: materialKeys.variantList(variantListParams),
		queryFn: async () => {
			const result = await materialUseCases.listMaterials(variantListParams);
			if (!result.ok) throw result.error;
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const productsQuery = createQuery(() => ({
		queryKey: materialKeys.productList(productListParams),
		queryFn: async () => {
			const result = await materialUseCases.listProducts(productListParams);
			if (!result.ok) throw result.error;
			return result.data;
		},
		placeholderData: keepPreviousData
	}));

	const categoryLookupQuery = createQuery(() => ({
		queryKey: categoryKeys.lookup(),
		queryFn: async () => {
			const result = await categoryUseCases.lookup();
			if (!result.ok) throw result.error;
			return result.data;
		}
	}));

	const brandLookupQuery = createQuery(() => ({
		queryKey: brandKeys.lookup(),
		queryFn: async () => {
			const result = await brandUseCases.lookup();
			if (!result.ok) throw result.error;
			return result.data;
		}
	}));

	const toggleVariantStatusMutation = createMutation(() => ({
		mutationFn: async (target: MaterialVariant) => {
			const nextStatus: MaterialStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await materialUseCases.updateMaterialStatus(target.id, nextStatus);
			if (!result.ok) throw result.error;
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(
				updated.status === 'ACTIVE' ? 'Varian SKU diaktifkan' : 'Varian SKU dinonaktifkan',
				{
					description:
						updated.status === 'ACTIVE'
							? `Varian "${updated.sku}" kini aktif untuk transaksi.`
							: `Varian "${updated.sku}" dinonaktifkan dari transaksi baru.`
				}
			);
			await queryClient.invalidateQueries({ queryKey: materialKeys.all });
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status varian', { description: error.message });
		}
	}));

	const toggleProductStatusMutation = createMutation(() => ({
		mutationFn: async (target: ProductSummary) => {
			const nextStatus: MaterialStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
			const result = await materialUseCases.updateProductStatus(target.id, nextStatus);
			if (!result.ok) throw result.error;
			return result.data;
		},
		onSuccess: async (updated) => {
			toast.success(
				updated.status === 'ACTIVE' ? 'Produk induk diaktifkan' : 'Produk induk dinonaktifkan',
				{
					description:
						updated.status === 'ACTIVE'
							? `Produk "${updated.name}" kini aktif.`
							: `Produk "${updated.name}" dinonaktifkan.`
				}
			);
			await queryClient.invalidateQueries({ queryKey: materialKeys.all });
		},
		onError: (error: Error) => {
			toast.danger('Gagal mengubah status produk', { description: error.message });
		}
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: async (target: MaterialDeleteTarget) => {
			const result =
				target.kind === 'variant'
					? await materialUseCases.deleteMaterial(target.item.id)
					: await materialUseCases.deleteProduct(target.item.id);
			if (!result.ok) throw result.error;
			return target;
		},
		onSuccess: async (target) => {
			if (target.kind === 'variant') {
				toast.success('Varian SKU dihapus', {
					description: `Varian "${target.item.sku}" telah dihapus dari katalog.`
				});
			} else {
				toast.success('Produk induk dihapus', {
					description: `Produk "${target.item.name}" telah dihapus dari katalog.`
				});
			}
			deleteOpen = false;
			deleteTarget = null;
			await queryClient.invalidateQueries({ queryKey: materialKeys.all });
		},
		onError: (error: Error) => {
			toast.danger('Gagal menghapus data', { description: error.message });
		}
	}));

	function openCreateVariantModal(presetProductId?: string): void {
		editingVariant = null;
		presetProductIdForVariant = presetProductId ?? null;
		variantModalOpen = true;
	}

	function openEditVariantModal(variant: MaterialVariant): void {
		editingVariant = variant;
		presetProductIdForVariant = null;
		variantModalOpen = true;
	}

	function openCreateProductModal(): void {
		editingProduct = null;
		productFormOpen = true;
	}

	function openEditProductModal(product: ProductSummary): void {
		editingProduct = product;
		productFormOpen = true;
	}

	function openProductDetailModal(productId: string): void {
		detailProductId = productId;
		productDetailOpen = true;
	}

	function openDeleteVariantDialog(variant: MaterialVariant): void {
		deleteTarget = { kind: 'variant', item: variant };
		deleteOpen = true;
	}

	function openDeleteProductDialog(product: ProductSummary): void {
		deleteTarget = { kind: 'product', item: product };
		deleteOpen = true;
	}

	function confirmDelete(): void {
		if (!deleteTarget) return;
		deleteMutation.mutate(deleteTarget);
	}

	function resetVariantFilters(): void {
		variantSearchInput = '';
		debouncedVariantSearch = '';
		variantStatusFilter = 'ALL';
		variantCategoryFilter = '';
		variantBrandFilter = '';
		variantPage = 1;
	}

	function resetProductFilters(): void {
		productSearchInput = '';
		debouncedProductSearch = '';
		productStatusFilter = 'ALL';
		productCategoryFilter = '';
		productBrandFilter = '';
		productPage = 1;
	}

	return {
		get activeTab() {
			return activeTab;
		},
		set activeTab(value: MaterialCatalogTab) {
			activeTab = value;
		},
		get variantSearchInput() {
			return variantSearchInput;
		},
		set variantSearchInput(value: string) {
			variantSearchInput = value;
		},
		get variantStatusFilter() {
			return variantStatusFilter;
		},
		set variantStatusFilter(value: MaterialStatus | 'ALL') {
			variantStatusFilter = value;
		},
		get variantCategoryFilter() {
			return variantCategoryFilter;
		},
		set variantCategoryFilter(value: string) {
			variantCategoryFilter = value;
		},
		get variantBrandFilter() {
			return variantBrandFilter;
		},
		set variantBrandFilter(value: string) {
			variantBrandFilter = value;
		},
		get variantPage() {
			return variantPage;
		},
		set variantPage(value: number) {
			variantPage = value;
		},
		get productSearchInput() {
			return productSearchInput;
		},
		set productSearchInput(value: string) {
			productSearchInput = value;
		},
		get productStatusFilter() {
			return productStatusFilter;
		},
		set productStatusFilter(value: MaterialStatus | 'ALL') {
			productStatusFilter = value;
		},
		get productCategoryFilter() {
			return productCategoryFilter;
		},
		set productCategoryFilter(value: string) {
			productCategoryFilter = value;
		},
		get productBrandFilter() {
			return productBrandFilter;
		},
		set productBrandFilter(value: string) {
			productBrandFilter = value;
		},
		get productPage() {
			return productPage;
		},
		set productPage(value: number) {
			productPage = value;
		},
		get variantModalOpen() {
			return variantModalOpen;
		},
		set variantModalOpen(value: boolean) {
			variantModalOpen = value;
		},
		get editingVariant() {
			return editingVariant;
		},
		get presetProductIdForVariant() {
			return presetProductIdForVariant;
		},
		get productFormOpen() {
			return productFormOpen;
		},
		set productFormOpen(value: boolean) {
			productFormOpen = value;
		},
		get editingProduct() {
			return editingProduct;
		},
		get productDetailOpen() {
			return productDetailOpen;
		},
		set productDetailOpen(value: boolean) {
			productDetailOpen = value;
		},
		get detailProductId() {
			return detailProductId;
		},
		get deleteOpen() {
			return deleteOpen;
		},
		set deleteOpen(value: boolean) {
			deleteOpen = value;
		},
		get deleteTarget() {
			return deleteTarget;
		},
		variantsQuery,
		productsQuery,
		categoryLookupQuery,
		brandLookupQuery,
		toggleVariantStatusMutation,
		toggleProductStatusMutation,
		deleteMutation,
		openCreateVariantModal,
		openEditVariantModal,
		openCreateProductModal,
		openEditProductModal,
		openProductDetailModal,
		openDeleteVariantDialog,
		openDeleteProductDialog,
		confirmDelete,
		resetVariantFilters,
		resetProductFilters
	};
}
