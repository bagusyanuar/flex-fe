<script lang="ts">
	import MaterialPage from '$features/material/presentation/components/MaterialPage.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { findSettingsHubItem } from '../settings.items';

	const item = findSettingsHubItem('/settings/materials');
	const title = item?.title ?? 'Katalog Material';
	pageTitleStore.set(title, [{ label: 'Pengaturan', href: '/settings' }, { label: title }]);
</script>

<MaterialPage />
