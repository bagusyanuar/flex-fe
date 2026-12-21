import { useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Uom } from '../../domain/uom.entity';
import { uomFormSchema } from '../../domain/uom.schema';
import { uomKeys } from '../../application/uom.usecases';
import { uomUseCases } from '../../infrastructure/uom.container';

export const UOM_CREATE_SUCCESS_MESSAGE = 'Satuan (UoM) berhasil ditambahkan';
export const UOM_UPDATE_SUCCESS_MESSAGE = 'Satuan (UoM) berhasil diperbarui';

export function useUomForm(options: { onSuccess: () => void }) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);

	const form = superForm(defaults(zod4(uomFormSchema)), {
		SPA: true,
		validators: zod4(uomFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = editingId
				? await uomUseCases.update(editingId, validated.data)
				: await uomUseCases.create(validated.data);

			if (!result.ok) {
				toast.danger(editingId ? 'Gagal memperbarui satuan' : 'Gagal menambahkan satuan', {
					description: result.error.message
				});
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: uomKeys.lookups() })
			]);

			toast.success(editingId ? 'Satuan diperbarui' : 'Satuan ditambahkan', {
				description: editingId
					? `Perubahan pada satuan "${result.data.name}" berhasil disimpan.`
					: `Satuan "${result.data.name}" berhasil disimpan ke daftar.`
			});
			options.onSuccess();
		}
	});

	function openCreate(): void {
		editingId = null;
		form.reset({
			data: {
				name: '',
				description: ''
			}
		});
	}

	function openEdit(uom: Uom): void {
		editingId = uom.id;
		form.reset({
			data: {
				name: uom.name,
				description: uom.description ?? ''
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
