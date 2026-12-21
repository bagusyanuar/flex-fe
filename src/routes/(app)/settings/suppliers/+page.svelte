<script lang="ts">
	import SupplierPage from '$features/supplier/presentation/components/SupplierPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Supplier', [
		{ label: 'Pengaturan', href: '/settings' },
		{ label: 'Supplier' }
	]);
</script>

<SupplierPage />
