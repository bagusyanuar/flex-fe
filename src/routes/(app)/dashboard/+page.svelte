<script lang="ts">
	import { Card, CardContent, CardHeader } from 'dystopia-linear-lib/components/card';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import { pageTitleStore } from '$lib/shared/presentation/page-title.store.svelte';

	pageTitleStore.set('Dashboard');
</script>

<div class="flex flex-col gap-6">
	<div class="flex flex-col gap-1">
		<Typography variant="h2" as="h1">Dashboard</Typography>
		<Typography variant="muted">
			Ringkasan stok bahan, pembelian, dan penjualan digital printing.
		</Typography>
	</div>

	<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
		<Card>
			<CardHeader>
				<Typography variant="muted" as="span">Total SKU Bahan</Typography>
			</CardHeader>
			<CardContent>
				<Typography variant="h2" as="p" class="tabular-nums">—</Typography>
			</CardContent>
		</Card>

		<Card>
			<CardHeader>
				<Typography variant="muted" as="span">Roll Menipis</Typography>
			</CardHeader>
			<CardContent>
				<Typography variant="h2" as="p" class="tabular-nums">—</Typography>
			</CardContent>
		</Card>

		<Card>
			<CardHeader>
				<Typography variant="muted" as="span">PO Menunggu GRN</Typography>
			</CardHeader>
			<CardContent>
				<Typography variant="h2" as="p" class="tabular-nums">—</Typography>
			</CardContent>
		</Card>

		<Card>
			<CardHeader>
				<Typography variant="muted" as="span">Piutang Jatuh Tempo</Typography>
			</CardHeader>
			<CardContent>
				<Typography variant="h2" as="p" class="tabular-nums">—</Typography>
			</CardContent>
		</Card>
	</div>
</div>
