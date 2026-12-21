<script lang="ts">
	import IconHistory from '~icons/lucide/history';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Kartu Stok');
</script>

<UnderConstruction
	title="Kartu Stok (Stock Ledger)"
	description="Riwayat permanen seluruh mutasi stok masuk, keluar, penyesuaian, opname, dan pembatalan transaksi."
	icon={IconHistory}
	backHref="/inventory"
	backLabel="Kembali ke Stok Bahan"
/>
