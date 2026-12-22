<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import { formatIdr } from '../utils/purchase-format';

	interface Props {
		open: boolean;
		titleText?: string;
		purchaseLabel: string;
		totalAmount: number;
		initialPaymentAmount?: number;
		isConfirming: boolean;
		onConfirm: () => void;
	}

	let {
		open = $bindable(false),
		titleText = 'Konfirmasi Pembelian',
		purchaseLabel,
		totalAmount,
		initialPaymentAmount = 0,
		isConfirming,
		onConfirm
	}: Props = $props();
</script>

<Dialog
	bind:open
	classes={{
		trigger: 'hidden',
		overlay: 'bg-overlay! backdrop-blur-sm',
		title: 'relative pl-13',
		description: 'pl-13'
	}}
>
	{#snippet trigger()}{/snippet}
	{#snippet title()}
		<span
			class="absolute top-0.5 left-0 flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary"
			aria-hidden="true"
		>
			<IconCheckCircle2 class="size-5" />
		</span>
		{titleText}
	{/snippet}
	{#snippet description()}
		Pastikan rincian item, satuan beli, dan nominal sudah sesuai faktur supplier.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Mengonfirmasi <strong class="font-semibold text-foreground">{purchaseLabel}</strong>
			senilai
			<strong class="font-semibold text-foreground tabular-nums">{formatIdr(totalAmount)}</strong>
			akan langsung menambah stok bahan di gudang sesuai konversi UoM.
		</Typography>

		{#if initialPaymentAmount > 0}
			<div class="rounded-lg border border-border bg-surface-subtle p-3">
				<Typography variant="small" class="text-foreground">
					Pembayaran awal sebesar
					<strong class="tabular-nums">{formatIdr(initialPaymentAmount)}</strong> akan langsung dicatat
					setelah nota dikonfirmasi.
				</Typography>
			</div>
		{/if}

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={isConfirming}>
				Periksa Lagi
			</Button>
			<Button type="button" isLoading={isConfirming} onclick={onConfirm}>
				Ya, Konfirmasi &amp; Tambah Stok
			</Button>
		</div>
	</div>
</Dialog>
