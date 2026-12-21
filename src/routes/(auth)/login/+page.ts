import { redirect } from '@sveltejs/kit';
import { authStore } from '$features/auth/presentation/auth.store.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url }) => {
	const isAuthenticated = await authStore.restoreSession();
	if (isAuthenticated) {
		const target = url.searchParams.get('redirect');
		const safeTarget = target && target.startsWith('/') ? target : '/dashboard';
		redirect(307, safeTarget);
	}
};
