<script lang="ts">
	import IconBarChart3 from '~icons/lucide/bar-chart-3';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Laporan');
</script>

<UnderConstruction
	title="Pusat Laporan"
	description="Hub laporan operasional untuk stok gudang, rekap pembelian & hutang supplier, serta penjualan & piutang customer."
	icon={IconBarChart3}
	backHref="/dashboard"
	backLabel="Kembali ke Dashboard"
/>
