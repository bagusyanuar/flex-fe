<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconBan from '~icons/lucide/ban';
	import { cancelPurchaseSchema } from '../../domain/purchase.schema';

	interface Props {
		open: boolean;
		purchaseNumber: string;
		isCancelling: boolean;
		onConfirm: (reason: string) => void;
	}

	let { open = $bindable(false), purchaseNumber, isCancelling, onConfirm }: Props = $props();

	let reason = $state('');
	let errorMessage = $state<string | null>(null);

	$effect(() => {
		if (open) {
			reason = '';
			errorMessage = null;
		}
	});

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;

		const parsed = cancelPurchaseSchema.safeParse({ reason });
		if (!parsed.success) {
			errorMessage = parsed.error.issues[0]?.message ?? 'Alasan pembatalan wajib diisi.';
			return;
		}

		onConfirm(parsed.data.reason);
	}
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
			class="absolute top-0.5 left-0 flex size-10 items-center justify-center rounded-lg border border-danger/20 bg-danger/10 text-danger"
			aria-hidden="true"
		>
			<IconBan class="size-5" />
		</span>
		Batalkan Pembelian (Void)
	{/snippet}
	{#snippet description()}
		Membatalkan nota <strong>{purchaseNumber}</strong> akan membalik mutasi stok masuk di gudang.
	{/snippet}

	<form class="space-y-4" onsubmit={handleSubmit}>
		<Typography variant="body" as="p">
			Pembatalan hanya dapat dilakukan jika transaksi belum memiliki pembayaran dan stok gudang saat
			ini masih mencukupi untuk ditarik kembali.
		</Typography>

		<div class="space-y-1.5">
			<Label for="void-reason">Alasan Pembatalan</Label>
			<Textarea
				id="void-reason"
				bind:value={reason}
				rows={3}
				placeholder="Contoh: Salah input varian atau nota dibatalkan supplier..."
				required
			/>
			{#if errorMessage}
				<HelperText invalid class="text-xs">{errorMessage}</HelperText>
			{/if}
		</div>

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={isCancelling}>
				Tutup
			</Button>
			<Button
				type="submit"
				class="bg-danger text-white hover:bg-danger/90"
				isLoading={isCancelling}
			>
				Batalkan Transaksi
			</Button>
		</div>
	</form>
</Dialog>
