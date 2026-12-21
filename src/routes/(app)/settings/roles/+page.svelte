<script lang="ts">
	import { UnderConstruction } from '$lib/components/layout/under-construction';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/roles');
	const title = item?.title ?? 'Role & Hak Akses';
	pageTitleStore.set(title, [{ label: 'Pengaturan', href: '/settings' }, { label: title }]);
</script>

<UnderConstruction
	{title}
	description={item?.description}
	icon={item?.icon}
	backHref="/settings"
	backLabel="Kembali ke Pengaturan"
/>
