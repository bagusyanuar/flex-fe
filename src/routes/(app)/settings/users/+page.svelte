<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/users');
	pageTitleStore.set(item?.title ?? 'Pengguna');
</script>

<UnderConstruction
	title={item?.title ?? 'Pengguna'}
	description={item?.description}
	icon={item?.icon}
	breadcrumbs={[{ label: 'Pengaturan', href: '/settings' }, { label: item?.title ?? 'Pengguna' }]}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
