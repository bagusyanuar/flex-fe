import { redirect } from '@sveltejs/kit';
import { authStore } from '$features/auth/presentation/auth.store.svelte';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ url }) => {
	const isAuthenticated = await authStore.restoreSession();
	if (!isAuthenticated) {
		const target = `${url.pathname}${url.search}`;
		const loginUrl =
			target && target !== '/' ? `/login?redirect=${encodeURIComponent(target)}` : '/login';
		redirect(307, loginUrl);
	}
};
