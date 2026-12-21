import { useQueryClient } from '@tanstack/svelte-query';
import { toast } from 'dystopia-linear-lib/components/toast';
import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { Customer } from '../../domain/customer.entity';
import { customerFormSchema } from '../../domain/customer.schema';
import { customerKeys } from '../../application/customer.usecases';
import { customerUseCases } from '../../infrastructure/customer.container';

export function useCustomerForm(options: { onSuccess: () => void }) {
	const queryClient = useQueryClient();
	let editingId = $state<string | null>(null);

	const form = superForm(defaults(zod4(customerFormSchema)), {
		SPA: true,
		validators: zod4(customerFormSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = editingId
				? await customerUseCases.update(editingId, validated.data)
				: await customerUseCases.create(validated.data);

			if (!result.ok) {
				toast.danger(editingId ? 'Gagal memperbarui customer' : 'Gagal menambahkan customer', {
					description: result.error.message
				});
				return;
			}

			await Promise.all([
				queryClient.invalidateQueries({ queryKey: customerKeys.lists() }),
				queryClient.invalidateQueries({ queryKey: customerKeys.lookups() })
			]);

			toast.success(editingId ? 'Customer diperbarui' : 'Customer ditambahkan', {
				description: editingId
					? `Perubahan pada customer "${result.data.name}" berhasil disimpan.`
					: `Customer "${result.data.name}" berhasil disimpan ke daftar.`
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

	function openEdit(customer: Customer): void {
		editingId = customer.id;
		form.reset({
			data: {
				name: customer.name,
				phone: customer.phone ?? '',
				address: customer.address ?? ''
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
