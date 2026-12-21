<script lang="ts">
	import IconShoppingCart from '~icons/lucide/shopping-cart';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Pembelian');
</script>

<UnderConstruction
	title="Pembelian (Direct Purchase)"
	description="Pencatatan pembelian barang dari supplier (auto stock-in) dan pelacakan pembayaran hutang (AP)."
	icon={IconShoppingCart}
	backHref="/dashboard"
	backLabel="Kembali ke Dashboard"
/>
