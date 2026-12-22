<script lang="ts">
	import { page } from '$app/state';
	import PurchaseFormPage from '$features/purchase/presentation/pages/PurchaseFormPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Edit Draft Pembelian', [
		{ label: 'Pembelian', href: '/purchasing' },
		{ label: 'Edit Draft' }
	]);
	const purchaseId = $derived(page.params.id ?? '');
</script>

<PurchaseFormPage {purchaseId} />
