import { defaults, superForm } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { loginSchema } from '../../domain/auth.schema';
import { authUseCases } from '../../infrastructure/auth.container';
import { authStore } from '../auth.store.svelte';

export const LOGIN_SUCCESS_MESSAGE = 'Berhasil masuk ke sistem';

export function useLoginForm(options: { onSuccess: () => void }) {
	const form = superForm(defaults(zod4(loginSchema)), {
		SPA: true,
		validators: zod4(loginSchema),
		resetForm: false,
		async onUpdate({ form: validated }) {
			if (!validated.valid) return;

			const result = await authUseCases.login(validated.data);
			if (!result.ok) {
				validated.message = result.error.message;
				return;
			}

			authStore.setSession(result.data);
			validated.message = LOGIN_SUCCESS_MESSAGE;
			options.onSuccess();
		}
	});

	return {
		form: form.form,
		errors: form.errors,
		constraints: form.constraints,
		enhance: form.enhance,
		message: form.message,
		submitting: form.submitting
	};
}
