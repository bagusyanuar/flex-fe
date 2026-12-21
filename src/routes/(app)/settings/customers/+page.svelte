<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/customers');
	pageTitleStore.set(item?.title ?? 'Customer B2B');
</script>

<UnderConstruction
	title={item?.title ?? 'Customer B2B'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[
		{ label: 'Pengaturan', href: '/settings' },
		{ label: item?.title ?? 'Customer B2B' }
	]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
