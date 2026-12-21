<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/uom');
	pageTitleStore.set(item?.title ?? 'Satuan (UoM) & Konversi');
</script>

<UnderConstruction
	title={item?.title ?? 'Satuan (UoM) & Konversi'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[
		{ label: 'Pengaturan', href: '/settings' },
		{ label: item?.title ?? 'Satuan (UoM) & Konversi' }
	]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
