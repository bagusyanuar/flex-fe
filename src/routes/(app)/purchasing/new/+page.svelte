<script lang="ts">
	import PurchaseFormPage from '$features/purchase/presentation/pages/PurchaseFormPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Buat Pembelian Baru', [
		{ label: 'Pembelian', href: '/purchasing' },
		{ label: 'Baru' }
	]);
</script>

<PurchaseFormPage />
