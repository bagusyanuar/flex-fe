<script lang="ts">
	import BrandPage from '$features/brand/presentation/components/BrandPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Merek (Brand)', [
		{ label: 'Pengaturan', href: '/settings' },
		{ label: 'Merek (Brand)' }
	]);
</script>

<BrandPage />
