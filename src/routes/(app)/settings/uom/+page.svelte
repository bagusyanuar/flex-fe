<script lang="ts">
	import UomPage from '$features/uom/presentation/components/UomPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Satuan', [{ label: 'Pengaturan', href: '/settings' }, { label: 'Satuan' }]);
</script>

<UomPage />
