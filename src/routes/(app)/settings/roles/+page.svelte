<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/roles');
	pageTitleStore.set(item?.title ?? 'Role & Hak Akses');
</script>

<UnderConstruction
	title={item?.title ?? 'Role & Hak Akses'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[
		{ label: 'Pengaturan', href: '/settings' },
		{ label: item?.title ?? 'Role & Hak Akses' }
	]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
