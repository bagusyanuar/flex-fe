<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { useQueryClient } from '@tanstack/svelte-query';
	import {
		Breadcrumb,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from 'dystopia-linear-lib/components/breadcrumb';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import { authStore } from '$features/auth/presentation/auth.store.svelte';
	import ChangePasswordModal from '$features/auth/presentation/components/ChangePasswordModal.svelte';
	import { AppLayout } from '$lib/components/layout/app-layout';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { themeStore } from '$lib/shared/presentation/theme.store.svelte';
	import { appNavSections } from './app.nav';
	import { buildSettingsCommandItems } from './settings/settings.items';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const queryClient = useQueryClient();

	let collapsed = $state(false);
	let changePasswordOpen = $state(false);

	const brand = {
		initial: 'FX',
		name: 'Flex Printing',
		subtitle: 'Material Inventory & Trading'
	};

	const currentUser = $derived({
		initials: authStore.initials,
		name: authStore.user?.name ?? 'Pengguna',
		subtitle: authStore.user?.email ?? authStore.user?.username ?? ''
	});

	const extraCommands = buildSettingsCommandItems((href: string) => {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(href);
	});

	async function handleLogout(): Promise<void> {
		await authStore.logout();
		queryClient.clear();
		await goto(resolve('/(auth)/login'));
	}

	async function handlePasswordChanged(): Promise<void> {
		queryClient.clear();
		await goto(resolve('/(auth)/login'));
	}
</script>

<AppLayout
	sections={appNavSections}
	{extraCommands}
	{brand}
	user={currentUser}
	activeHref={page.url.pathname}
	bind:collapsed
	version="0.1.0"
	isDark={themeStore.isDark}
	onToggleTheme={() => themeStore.toggle()}
	onNavigate={(href: string) => {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(href);
	}}
	onChangePassword={() => (changePasswordOpen = true)}
	onLogout={handleLogout}
>
	{#snippet title()}
		{#if pageTitleStore.breadcrumbs.length > 0}
			<Breadcrumb>
				<BreadcrumbList>
					{#each pageTitleStore.breadcrumbs as crumb, index (crumb.label)}
						{#if index > 0}
							<BreadcrumbSeparator />
						{/if}
						<BreadcrumbItem>
							{#if crumb.href && index < pageTitleStore.breadcrumbs.length - 1}
								<BreadcrumbLink
									href={crumb.href}
									onclick={(event: MouseEvent) => {
										event.preventDefault();
										if (crumb.href) {
											// eslint-disable-next-line svelte/no-navigation-without-resolve
											void goto(crumb.href);
										}
									}}
								>
									{crumb.label}
								</BreadcrumbLink>
							{:else}
								<BreadcrumbPage>{crumb.label}</BreadcrumbPage>
							{/if}
						</BreadcrumbItem>
					{/each}
				</BreadcrumbList>
			</Breadcrumb>
		{:else}
			<Typography variant="h4" as="span" class="truncate text-sm font-medium text-foreground">
				{pageTitleStore.title || 'Dashboard'}
			</Typography>
		{/if}
	{/snippet}

	{@render children()}
</AppLayout>

<ChangePasswordModal bind:open={changePasswordOpen} onSuccess={handlePasswordChanged} />
