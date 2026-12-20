<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { AppLayout } from '$lib/components/layout/app-layout';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import { themeStore } from '$lib/shared/presentation/theme.store.svelte';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { appNavSections } from './app.nav';

	let { children } = $props();

	let collapsed = $state(false);

	const brand = {
		initial: 'FX',
		name: 'Flex Printing',
		subtitle: 'Material Inventory & Trading'
	};

	const currentUser = {
		initials: 'AD',
		name: 'Admin Gudang',
		subtitle: 'admin@flexprinting.id'
	};
</script>

<AppLayout
	sections={appNavSections}
	{brand}
	user={currentUser}
	activeHref={page.url.pathname}
	bind:collapsed
	version="0.1.0"
	isDark={themeStore.isDark}
	onToggleTheme={() => themeStore.toggle()}
	onNavigate={(href) => goto(href)}
>
	{#snippet title()}
		<Typography variant="h4" as="span" class="truncate text-sm font-medium text-foreground">
			{pageTitleStore.title || 'Dashboard'}
		</Typography>
	{/snippet}

	{@render children()}
</AppLayout>
