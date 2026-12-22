<script lang="ts">
	import { page } from '$app/state';
	import PurchaseDetailPage from '$features/purchase/presentation/pages/PurchaseDetailPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Detail Pembelian', [
		{ label: 'Pembelian', href: '/purchasing' },
		{ label: 'Detail' }
	]);
	const purchaseId = $derived(page.params.id ?? '');
</script>

<PurchaseDetailPage {purchaseId} />
