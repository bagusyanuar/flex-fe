import { createQuery, useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { uomKeys } from '$features/uom/application/uom.usecases';
import { uomUseCases } from '$features/uom/infrastructure/uom.container';
import { materialKeys } from '../../application/material.usecases';
import type { MaterialVariant, MaterialVariantFormInput } from '../../domain/material.entity';
import { materialVariantFormSchema } from '../../domain/material.schema';
import { materialUseCases } from '../../infrastructure/material.container';

interface UseVariantFormOptions {
	onSuccess: () => void;
}

export function useVariantForm(options: UseVariantFormOptions) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);
	let editingHasTransactions = $state(false);

	const productLookupQuery = createQuery(() => ({
		queryKey: materialKeys.productLookup(),
		queryFn: async () => {
			const result = await materialUseCases.lookupProducts();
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

	const initialValues: MaterialVariantFormInput = {
		productId: '',
		sku: '',
		variantName: '',
		baseUomId: '',
		baseSellPrice: 0,
		minStock: 0,
		conversions: []
	};

	const { form, errors, enhance, submitting, reset } = superForm(
		defaults(initialValues, zod4(materialVariantFormSchema)),
		{
			SPA: true,
			dataType: 'json',
			validators: zod4(materialVariantFormSchema),
			resetForm: false,
			async onUpdate({ form: validated }) {
				if (!validated.valid) return;

				const payload: MaterialVariantFormInput = validated.data;
				const result = editingId
					? await materialUseCases.updateMaterial(editingId, payload)
					: await materialUseCases.createMaterial(payload);

				if (!result.ok) {
					toast.danger(
						editingId ? 'Gagal memperbarui item material' : 'Gagal menambahkan item material',
						{ description: result.error.message }
					);
					return;
				}

				toast.success(editingId ? 'Item material diperbarui' : 'Item material ditambahkan', {
					description: editingId
						? `Perubahan pada SKU "${result.data.sku}" telah disimpan.`
						: `SKU "${result.data.sku}" berhasil ditambahkan ke katalog.`
				});

				await queryClient.invalidateQueries({ queryKey: materialKeys.all });
				options.onSuccess();
			}
		}
	);

	function openCreate(presetProductId?: string): void {
		editingId = null;
		editingHasTransactions = false;
		reset({
			data: {
				productId: presetProductId ?? '',
				sku: '',
				variantName: '',
				baseUomId: '',
				baseSellPrice: 0,
				minStock: 0,
				conversions: []
			}
		});
	}

	function openEdit(variant: MaterialVariant): void {
		editingId = variant.id;
		editingHasTransactions = variant.hasStockOrTransaction;
		reset({
			data: {
				productId: variant.productId,
				sku: variant.sku,
				variantName: variant.variantName,
				baseUomId: variant.baseUomId,
				baseSellPrice: variant.baseSellPrice,
				minStock: variant.minStock,
				conversions: variant.conversions.map((c) => ({
					uomId: c.uomId,
					conversionFactor: c.conversionFactor,
					sellPrice: c.sellPrice,
					isDefaultPurchase: c.isDefaultPurchase,
					isDefaultSales: c.isDefaultSales
				}))
			}
		});
	}

	function addConversionRow(): void {
		form.update(($f) => ({
			...$f,
			conversions: [
				...$f.conversions,
				{
					uomId: '',
					conversionFactor: 1,
					sellPrice: null,
					isDefaultPurchase: false,
					isDefaultSales: false
				}
			]
		}));
	}

	function removeConversionRow(index: number): void {
		form.update(($f) => ({
			...$f,
			conversions: $f.conversions.filter((_, i) => i !== index)
		}));
	}

	function setDefaultPurchase(index: number, checked: boolean): void {
		form.update(($f) => ({
			...$f,
			conversions: $f.conversions.map((c, i) => ({
				...c,
				isDefaultPurchase: i === index ? checked : checked ? false : c.isDefaultPurchase
			}))
		}));
	}

	function setDefaultSales(index: number, checked: boolean): void {
		form.update(($f) => ({
			...$f,
			conversions: $f.conversions.map((c, i) => ({
				...c,
				isDefaultSales: i === index ? checked : checked ? false : c.isDefaultSales
			}))
		}));
	}

	function suggestSku(productName?: string): void {
		form.update(($f) => {
			const words = (productName || 'SKU')
				.trim()
				.split(/\s+/)
				.filter(Boolean)
				.slice(0, 2)
				.map((w) => w.slice(0, 3).toUpperCase())
				.join('');
			const variantToken = $f.variantName
				.trim()
				.replace(/[^a-zA-Z0-9]+/g, '-')
				.replace(/^-|-$/g, '')
				.slice(0, 12)
				.toUpperCase();
			const prefix = words || 'SKU';
			const sku = variantToken ? `${prefix}-${variantToken}` : prefix;
			return { ...$f, sku };
		});
	}

	return {
		form,
		errors,
		enhance,
		submitting,
		get isEditing() {
			return editingId !== null;
		},
		get hasTransactions() {
			return editingHasTransactions;
		},
		productLookupQuery,
		uomLookupQuery,
		openCreate,
		openEdit,
		addConversionRow,
		removeConversionRow,
		setDefaultPurchase,
		setDefaultSales,
		suggestSku
	};
}
