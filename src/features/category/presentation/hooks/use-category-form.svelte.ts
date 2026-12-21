import { createQuery, useQueryClient } from '@tanstack/svelte-query';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Category } from '../../domain/category.entity';
import { categoryFormSchema } from '../../domain/category.schema';
import { categoryKeys } from '../../application/category.usecases';
import { categoryUseCases } from '../../infrastructure/category.container';

export const CATEGORY_CREATE_SUCCESS_MESSAGE = 'Kategori berhasil ditambahkan';
export const CATEGORY_UPDATE_SUCCESS_MESSAGE = 'Kategori berhasil diperbarui';

export function useCategoryForm(options: { onSuccess: () => void }) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);

	const parentLookupQuery = createQuery(() => ({
		queryKey: categoryKeys.lookup(),
		queryFn: async () => {
			const result = await categoryUseCases.lookup();
			if (!result.ok) {
				throw result.error;
			}
			return result.data;
		}
	}));

	const parentOptions = $derived(
		(parentLookupQuery.data ?? []).filter((item) => item.id !== editingId)
	);

	const form = superForm(defaults(zod4(categoryFormSchema)), {
		SPA: true,
		validators: zod4(categoryFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = editingId
				? await categoryUseCases.update(editingId, validated.data)
				: await categoryUseCases.create(validated.data);

			if (!result.ok) {
				validated.message = result.error.message;
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: categoryKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: categoryKeys.lookups() })
			]);

			validated.message = editingId
				? CATEGORY_UPDATE_SUCCESS_MESSAGE
				: CATEGORY_CREATE_SUCCESS_MESSAGE;
			options.onSuccess();
		}
	});

	function openCreate(): void {
		editingId = null;
		form.reset({
			data: {
				parentId: '',
				code: '',
				name: '',
				description: ''
			}
		});
	}

	function openEdit(category: Category): void {
		editingId = category.id;
		form.reset({
			data: {
				parentId: category.parentId ?? '',
				code: category.code,
				name: category.name,
				description: category.description ?? ''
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
		get parentOptions() {
			return parentOptions;
		},
		openCreate,
		openEdit
	};
}
