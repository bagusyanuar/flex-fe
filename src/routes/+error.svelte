<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Card, CardContent } from 'dystopia-linear-lib/components/card';
	import { EmptyState } from 'dystopia-linear-lib/components/empty-state';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconArrowLeft from '~icons/lucide/arrow-left';
	import IconCompass from '~icons/lucide/compass';
	import IconHome from '~icons/lucide/home';

	const isNotFound = $derived(page.status === 404);
	const heading = $derived(isNotFound ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan');
	const errorMessage = $derived(
		isNotFound
			? 'Halaman yang Anda cari tidak tersedia atau alamat URL yang dimasukkan kurang tepat.'
			: page.error?.message || 'Terjadi gangguan saat memuat halaman ini.'
	);
</script>

<svelte:head>
	<title>{page.status} - Flex Printing</title>
</svelte:head>

<main class="flex min-h-screen items-center justify-center bg-canvas p-6">
	<Card class="w-full max-w-lg border border-border bg-surface shadow-sm">
		<CardContent class="py-12">
			<EmptyState>
				{#snippet icon()}
					<div
						class="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground-subtle"
					>
						<IconCompass class="size-6" />
					</div>
				{/snippet}

				{#snippet title()}
					<span class="inline-flex flex-col items-center gap-2">
						<Badge variant={isNotFound ? 'secondary' : 'danger'} size="sm">
							Error {page.status}
						</Badge>
						<Typography variant="h2" as="h1">{heading}</Typography>
					</span>
				{/snippet}

				{#snippet description()}
					<Typography variant="muted" as="span" class="max-w-sm text-center">
						{errorMessage}
					</Typography>
				{/snippet}

				<div class="flex flex-wrap items-center justify-center gap-cozy">
					<Button
						variant="outline"
						size="sm"
						onclick={() => {
							if (typeof history !== 'undefined' && history.length > 1) {
								history.back();
							} else {
								void goto(resolve('/(app)/dashboard'));
							}
						}}
					>
						<IconArrowLeft class="size-4" />
						Kembali
					</Button>
					<Button size="sm" onclick={() => goto(resolve('/(app)/dashboard'))}>
						<IconHome class="size-4" />
						Ke Dashboard
					</Button>
				</div>
			</EmptyState>
		</CardContent>
	</Card>
</main>
