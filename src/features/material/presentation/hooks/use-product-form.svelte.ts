import { get } from 'svelte/store';
import { createQuery, useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { brandKeys } from '$features/brand/application/brand.usecases';
import { brandUseCases } from '$features/brand/infrastructure/brand.container';
import { categoryKeys } from '$features/category/application/category.usecases';
import { categoryUseCases } from '$features/category/infrastructure/category.container';
import { uomKeys } from '$features/uom/application/uom.usecases';
import { uomUseCases } from '$features/uom/infrastructure/uom.container';
import { materialKeys } from '../../application/material.usecases';
import type {
	ProductFormInput,
	ProductInitialVariantInput,
	ProductSummary,
	ProductUpdateInput
} from '../../domain/material.entity';
import { productFormSchema, productUpdateSchema } from '../../domain/material.schema';
import { materialUseCases } from '../../infrastructure/material.container';

interface UseProductFormOptions {
	onSuccess: () => void;
}

function createEmptyInitialVariant(): ProductInitialVariantInput {
	return {
		sku: '',
		variantName: '',
		baseUomId: '',
		baseSellPrice: 0,
		minStock: 0
	};
}

export function useProductForm(options: UseProductFormOptions) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);
	let currentStep = $state<1 | 2>(1);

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

	const uomLookupQuery = createQuery(() => ({
		queryKey: uomKeys.lookup(),
		queryFn: async () => {
			const result = await uomUseCases.lookup();
			if (!result.ok) throw result.error;
			return result.data;
		}
	}));

	const createDefaults: ProductFormInput = {
		name: '',
		categoryId: '',
		brandId: '',
		description: '',
		variants: [createEmptyInitialVariant()]
	};

	const createSuperForm = superForm(defaults(createDefaults, zod4(productFormSchema)), {
		SPA: true,
		dataType: 'json',
		validators: zod4(productFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;
			const result = await materialUseCases.createProduct(validated.data);
			if (!result.ok) {
				toast.danger('Gagal menambahkan grup produk', { description: result.error.message });
				return;
			}
			toast.success('Grup produk ditambahkan', {
				description: `Produk "${result.data.name}" beserta ${result.data.variants.length} item berhasil disimpan.`
			});
			await queryClient.invalidateQueries({ queryKey: materialKeys.all });
			options.onSuccess();
		}
	});

	const updateDefaults: ProductUpdateInput = {
		name: '',
		categoryId: '',
		brandId: '',
		description: ''
	};

	const updateSuperForm = superForm(defaults(updateDefaults, zod4(productUpdateSchema)), {
		SPA: true,
		validators: zod4(productUpdateSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid || !editingId) return;
			const result = await materialUseCases.updateProduct(editingId, validated.data);
			if (!result.ok) {
				toast.danger('Gagal memperbarui grup produk', { description: result.error.message });
				return;
			}
			toast.success('Grup produk diperbarui', {
				description: `Perubahan pada produk "${result.data.name}" telah disimpan.`
			});
			await queryClient.invalidateQueries({ queryKey: materialKeys.all });
			options.onSuccess();
		}
	});

	function openCreate(): void {
		editingId = null;
		currentStep = 1;
		createSuperForm.reset({
			data: {
				name: '',
				categoryId: '',
				brandId: '',
				description: '',
				variants: [createEmptyInitialVariant()]
			}
		});
	}

	async function nextStep(): Promise<void> {
		await Promise.all([
			createSuperForm.validate('name'),
			createSuperForm.validate('categoryId'),
			createSuperForm.validate('brandId')
		]);
		const current = get(createSuperForm.form);
		const parsed = productUpdateSchema.safeParse({
			name: current.name,
			categoryId: current.categoryId,
			brandId: current.brandId,
			description: current.description
		});
		if (parsed.success) {
			currentStep = 2;
		}
	}

	function prevStep(): void {
		currentStep = 1;
	}

	function suggestVariantSku(index: number): void {
		createSuperForm.form.update(($f) => {
			const words = ($f.name || 'SKU')
				.trim()
				.split(/\s+/)
				.filter(Boolean)
				.slice(0, 2)
				.map((w) => w.slice(0, 3).toUpperCase())
				.join('');
			const prefix = words || 'SKU';
			const variant = $f.variants[index];
			if (!variant) return $f;
			const token = variant.variantName
				.trim()
				.replace(/[^a-zA-Z0-9]+/g, '-')
				.replace(/^-|-$/g, '')
				.slice(0, 12)
				.toUpperCase();
			const sku = token ? `${prefix}-${token}` : prefix;
			return {
				...$f,
				variants: $f.variants.map((v, i) => (i === index ? { ...v, sku } : v))
			};
		});
	}

	function openEdit(product: ProductSummary): void {
		editingId = product.id;
		updateSuperForm.reset({
			data: {
				name: product.name,
				categoryId: product.categoryId,
				brandId: product.brandId,
				description: product.description ?? ''
			}
		});
	}

	function addVariantRow(): void {
		createSuperForm.form.update(($f) => ({
			...$f,
			variants: [...$f.variants, createEmptyInitialVariant()]
		}));
	}

	function removeVariantRow(index: number): void {
		createSuperForm.form.update(($f) => {
			if ($f.variants.length <= 1) return $f;
			return {
				...$f,
				variants: $f.variants.filter((_, i) => i !== index)
			};
		});
	}

	return {
		get isEditing() {
			return editingId !== null;
		},
		get currentStep() {
			return currentStep;
		},
		createForm: createSuperForm.form,
		createErrors: createSuperForm.errors,
		createEnhance: createSuperForm.enhance,
		createSubmitting: createSuperForm.submitting,
		updateForm: updateSuperForm.form,
		updateErrors: updateSuperForm.errors,
		updateEnhance: updateSuperForm.enhance,
		updateSubmitting: updateSuperForm.submitting,
		categoryLookupQuery,
		brandLookupQuery,
		uomLookupQuery,
		openCreate,
		openEdit,
		nextStep,
		prevStep,
		suggestVariantSku,
		addVariantRow,
		removeVariantRow
	};
}
