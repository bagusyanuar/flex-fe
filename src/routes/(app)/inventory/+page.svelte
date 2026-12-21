<script lang="ts">
	import IconBoxes from '~icons/lucide/boxes';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Stok Bahan');
</script>

<UnderConstruction
	title="Stok Bahan (On-Hand)"
	description="Pemantauan jumlah stok fisik aktual per material dalam satuan dasar dan peringatan stok menipis."
	icon={IconBoxes}
	backHref="/dashboard"
	backLabel="Kembali ke Dashboard"
/>
