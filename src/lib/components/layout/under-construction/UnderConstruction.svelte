<script lang="ts">
	import type { Component } from 'svelte';
	import { goto } from '$app/navigation';
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card, CardContent } from 'dystopia-linear-lib/components/card';
	import { EmptyState } from 'dystopia-linear-lib/components/empty-state';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconArrowLeft from '~icons/lucide/arrow-left';
	import IconConstruction from '~icons/lucide/construction';

	interface UnderConstructionProps {
		title: string;
		description?: string;
		icon?: Component<{ class?: string }>;
		backHref?: string;
		backLabel?: string;
		statusLabel?: string;
	}

	let {
		title: pageTitle,
		description:
			pageDescription = 'Halaman ini sedang disiapkan dan akan segera tersedia pada tahap pengembangan berikutnya.',
		icon: IconComponent = IconConstruction,
		backHref,
		backLabel = 'Kembali',
		statusLabel = 'Dalam Pengembangan'
	}: UnderConstructionProps = $props();

	function navigateTo(href: string): void {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(href);
	}
</script>

<div class="flex w-full flex-col gap-6">
	<Card class="border border-border bg-surface shadow-xs">
		<CardContent class="py-12">
			<EmptyState>
				{#snippet icon()}
					<div
						class="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground-subtle"
					>
						<IconComponent class="size-6" />
					</div>
				{/snippet}

				{#snippet title()}
					<span class="inline-flex flex-col items-center gap-2">
						<Badge variant="secondary" size="sm">{statusLabel}</Badge>
						<Typography variant="h3" as="span">{pageTitle}</Typography>
					</span>
				{/snippet}

				{#snippet description()}
					<Typography variant="muted" as="span" class="max-w-md text-center">
						{pageDescription}
					</Typography>
				{/snippet}

				{#if backHref}
					<Button variant="outline" size="sm" onclick={() => navigateTo(backHref)}>
						<IconArrowLeft class="size-4" />
						{backLabel}
					</Button>
				{/if}
			</EmptyState>
		</CardContent>
	</Card>
</div>
