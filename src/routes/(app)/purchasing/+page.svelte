<script lang="ts">
	import PurchaseListPage from '$features/purchase/presentation/pages/PurchaseListPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Pembelian');
</script>

<PurchaseListPage />
