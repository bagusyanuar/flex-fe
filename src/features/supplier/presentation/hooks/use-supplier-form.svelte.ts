import { useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Supplier } from '../../domain/supplier.entity';
import { supplierFormSchema } from '../../domain/supplier.schema';
import { supplierKeys } from '../../application/supplier.usecases';
import { supplierUseCases } from '../../infrastructure/supplier.container';

export function useSupplierForm(options: { onSuccess: () => void }) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);

	const form = superForm(defaults(zod4(supplierFormSchema)), {
		SPA: true,
		validators: zod4(supplierFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = editingId
				? await supplierUseCases.update(editingId, validated.data)
				: await supplierUseCases.create(validated.data);

			if (!result.ok) {
				toast.danger(editingId ? 'Gagal memperbarui supplier' : 'Gagal menambahkan supplier', {
					description: result.error.message
				});
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: supplierKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: supplierKeys.lookups() })
			]);

			toast.success(editingId ? 'Supplier diperbarui' : 'Supplier ditambahkan', {
				description: editingId
					? `Perubahan pada supplier "${result.data.name}" berhasil disimpan.`
					: `Supplier "${result.data.name}" berhasil disimpan ke daftar.`
			});
			options.onSuccess();
		}
	});

	function openCreate(): void {
		editingId = null;
		form.reset({
			data: {
				name: '',
				phone: '',
				address: ''
			}
		});
	}

	function openEdit(supplier: Supplier): void {
		editingId = supplier.id;
		form.reset({
			data: {
				name: supplier.name,
				phone: supplier.phone ?? '',
				address: supplier.address ?? ''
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
