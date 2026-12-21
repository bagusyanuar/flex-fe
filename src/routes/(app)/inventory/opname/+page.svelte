<script lang="ts">
	import IconClipboardCheck from '~icons/lucide/clipboard-check';
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Opname & Penyesuaian');
</script>

<UnderConstruction
	title="Stock Opname & Penyesuaian"
	description="Pencatatan stok rusak/hilang dan penghitungan fisik berkala beserta mekanisme persetujuan."
	icon={IconClipboardCheck}
	backHref="/inventory"
	backLabel="Kembali ke Stok Bahan"
/>
