<script lang="ts">
	import { goto } from '$app/navigation';
	import { Card, CardContent } from 'dystopia-linear-lib/components/card';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconArrowRight from '~icons/lucide/arrow-right';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';
	import { settingsHubGroups } from './settings.items';

	pageTitleStore.set('Pengaturan');

	function handleNavigate(href: string): void {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(href);
	}
</script>

<div class="flex w-full flex-col gap-8">
	<header class="space-y-1">
		<Typography variant="h2" as="h1">Pengaturan &amp; Master Data</Typography>
		<Typography variant="muted" as="p">
			Pusat pengelolaan katalog bahan percetakan, satuan, mitra bisnis, serta akses pengguna.
		</Typography>
	</header>

	<div class="flex flex-col gap-8">
		{#each settingsHubGroups as group (group.id)}
			<section class="flex flex-col gap-4">
				<div class="space-y-0.5">
					<Typography variant="h3" as="h2">{group.title}</Typography>
					<Typography variant="muted" as="p">{group.description}</Typography>
				</div>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each group.items as item (item.id)}
						<button
							type="button"
							onclick={() => handleNavigate(item.href)}
							class="group block w-full cursor-pointer rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						>
							<Card
								class="h-full border border-border bg-surface shadow-xs transition-colors duration-150 group-hover:border-primary/40 group-hover:bg-surface-subtle"
							>
								<CardContent class="flex h-full flex-col gap-3 p-5">
									<div class="flex items-start justify-between gap-3">
										<div
											class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-subtle text-foreground transition-colors duration-150 group-hover:border-primary/30 group-hover:text-primary"
										>
											<item.icon class="size-5" />
										</div>
										<IconArrowRight
											class="size-4 shrink-0 text-foreground-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground"
										/>
									</div>

									<div class="space-y-1">
										<Typography variant="h4" as="h3">{item.title}</Typography>
										<Typography variant="muted" as="p">{item.description}</Typography>
									</div>
								</CardContent>
							</Card>
						</button>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</div>
