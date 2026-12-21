<script lang="ts">
	import CategoryPage from '$features/category/presentation/components/CategoryPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Kategori', [
		{ label: 'Pengaturan', href: '/settings' },
		{ label: 'Kategori' }
	]);
</script>

<CategoryPage />
