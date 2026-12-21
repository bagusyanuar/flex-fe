import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { changePasswordSchema } from '../../domain/auth.schema';
import { authUseCases } from '../../infrastructure/auth.container';
import { authStore } from '../auth.store.svelte';

export const CHANGE_PASSWORD_SUCCESS_MESSAGE =
	'Password berhasil diubah. Silakan masuk kembali dengan password baru.';

export function useChangePasswordForm(options: { onSuccess: () => void }) {
	const form = superForm(defaults(zod4(changePasswordSchema)), {
		SPA: true,
		validators: zod4(changePasswordSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = await authUseCases.changePassword(validated.data);
			if (!result.ok) {
				validated.message = result.error.message;
				return;
			}

			authStore.clear();
			validated.message = CHANGE_PASSWORD_SUCCESS_MESSAGE;
			options.onSuccess();
		}
	});

	function resetForm(): void {
		form.reset({
			data: {
				currentPassword: '',
				newPassword: '',
				confirmPassword: ''
			}
		});
	}

	return {
		form: form.form,
		errors: form.errors,
		constraints: form.constraints,
		enhance: form.enhance,
		message: form.message,
		submitting: form.submitting,
		resetForm
	};
}
