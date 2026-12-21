<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import LoginForm from '$features/auth/presentation/components/LoginForm.svelte';

	async function handleLoginSuccess(): Promise<void> {
		const target = page.url.searchParams.get('redirect');
		if (target && target.startsWith('/') && !target.startsWith('//')) {
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			await goto(target);
			return;
		}
		await goto(resolve('/(app)/dashboard'));
	}
</script>

<svelte:head>
	<title>Masuk - Flex Printing</title>
</svelte:head>

<main class="flex min-h-screen items-center justify-center bg-canvas p-6">
	<LoginForm onSuccess={handleLoginSuccess} />
</main>
