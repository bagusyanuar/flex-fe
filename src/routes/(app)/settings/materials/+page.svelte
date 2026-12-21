<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/materials');
	pageTitleStore.set(item?.title ?? 'Material & Varian');
</script>

<UnderConstruction
	title={item?.title ?? 'Material & Varian'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[
		{ label: 'Pengaturan', href: '/settings' },
		{ label: item?.title ?? 'Material & Varian' }
	]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
