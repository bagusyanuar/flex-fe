<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/brands');
	pageTitleStore.set(item?.title ?? 'Merek (Brand)');
</script>

<UnderConstruction
	title={item?.title ?? 'Merek (Brand)'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[
		{ label: 'Pengaturan', href: '/settings' },
		{ label: item?.title ?? 'Merek (Brand)' }
	]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
