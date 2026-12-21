<script lang="ts">
	import IconReceipt from '~icons/lucide/receipt';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Penjualan');
</script>

<UnderConstruction
	title="Penjualan B2B (Direct Sales)"
	description="Pencatatan penjualan ke customer B2B (auto stock-out) dan pelacakan pembayaran piutang (AR)."
	icon={IconReceipt}
	backHref="/dashboard"
	backLabel="Kembali ke Dashboard"
/>
