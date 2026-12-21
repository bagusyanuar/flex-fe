import { useQueryClient } from '@tanstack/svelte-query';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Brand } from '../../domain/brand.entity';
import { brandFormSchema } from '../../domain/brand.schema';
import { brandKeys } from '../../application/brand.usecases';
import { brandUseCases } from '../../infrastructure/brand.container';

export const BRAND_CREATE_SUCCESS_MESSAGE = 'Merek berhasil ditambahkan';
export const BRAND_UPDATE_SUCCESS_MESSAGE = 'Merek berhasil diperbarui';

export function useBrandForm(options: { onSuccess: () => void }) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);

	const form = superForm(defaults(zod4(brandFormSchema)), {
		SPA: true,
		validators: zod4(brandFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = editingId
				? await brandUseCases.update(editingId, validated.data)
				: await brandUseCases.create(validated.data);

			if (!result.ok) {
				validated.message = result.error.message;
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: brandKeys.lookups() })
			]);

			validated.message = editingId ? BRAND_UPDATE_SUCCESS_MESSAGE : BRAND_CREATE_SUCCESS_MESSAGE;
			options.onSuccess();
		}
	});

	function openCreate(): void {
		editingId = null;
		form.reset({
			data: {
				code: '',
				name: '',
				description: ''
			}
		});
	}

	function openEdit(brand: Brand): void {
		editingId = brand.id;
		form.reset({
			data: {
				code: brand.code,
				name: brand.name,
				description: brand.description ?? ''
			}
		});
	}

	return {
		form: form.form,
		errors: form.errors,
		enhance: form.enhance,
		message: form.message,
		submitting: form.submitting,
		get isEditing() {
			return editingId !== null;
		},
		openCreate,
		openEdit
	};
}
