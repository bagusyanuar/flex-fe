<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Combobox, type ComboboxOption } from 'dystopia-linear-lib/components/combobox';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { HelperText } from 'dystopia-linear-lib/components/helper-text';
	import { Label } from 'dystopia-linear-lib/components/label';
	import { NumberField } from 'dystopia-linear-lib/components/number-field';
	import { Textarea } from 'dystopia-linear-lib/components/textarea';
	import { TextField } from 'dystopia-linear-lib/components/text-field';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconWallet from '~icons/lucide/wallet';
	import type { PurchasePaymentMethod, RecordPaymentInput } from '../../domain/purchase.entity';
	import { recordPaymentSchema } from '../../domain/purchase.schema';
	import {
		formatIdr,
		getTodayIsoDate,
		PURCHASE_PAYMENT_METHOD_LABELS
	} from '../utils/purchase-format';

	interface Props {
		open: boolean;
		purchaseNumber: string;
		remainingAmount: number;
		isPaying: boolean;
		onSubmit: (input: RecordPaymentInput) => void;
	}

	let {
		open = $bindable(false),
		purchaseNumber,
		remainingAmount,
		isPaying,
		onSubmit
	}: Props = $props();

	let paymentDate = $state(getTodayIsoDate());
	let amountNum = $state<number | undefined>(undefined);
	let paymentMethod = $state<PurchasePaymentMethod>('TRANSFER');
	let referenceNumber = $state('');
	let notes = $state('');
	let errorMessage = $state<string | null>(null);

	const paymentMethodOptions: ComboboxOption<string>[] = Object.entries(
		PURCHASE_PAYMENT_METHOD_LABELS
	).map(([value, label]) => ({
		value,
		label
	}));

	$effect(() => {
		if (open) {
			paymentDate = getTodayIsoDate();
			amountNum = remainingAmount > 0 ? remainingAmount : undefined;
			paymentMethod = 'TRANSFER';
			referenceNumber = '';
			notes = '';
			errorMessage = null;
		}
	});

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;

		const amount = amountNum;
		if (amount === undefined || Number.isNaN(amount) || amount <= 0) {
			errorMessage = 'Nominal pembayaran harus lebih dari 0.';
			return;
		}
		if (amount > remainingAmount) {
			errorMessage = `Nominal pembayaran tidak boleh melebihi sisa hutang (${formatIdr(remainingAmount)}).`;
			return;
		}

		const parsed = recordPaymentSchema.safeParse({
			paymentDate,
			amount,
			paymentMethod,
			referenceNumber,
			notes
		});

		if (!parsed.success) {
			errorMessage = parsed.error.issues[0]?.message ?? 'Periksa kembali data pembayaran.';
			return;
		}

		onSubmit(parsed.data);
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
			class="absolute top-0.5 left-0 flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary"
			aria-hidden="true"
		>
			<IconWallet class="size-5" />
		</span>
		Catat Pembayaran Hutang
	{/snippet}
	{#snippet description()}
		Pembayaran untuk nota <strong>{purchaseNumber}</strong> · Sisa hutang:
		<strong class="tabular-nums">{formatIdr(remainingAmount)}</strong>
	{/snippet}

	<form class="space-y-4" onsubmit={handleSubmit}>
		<div class="grid gap-4 sm:grid-cols-2">
			<div class="space-y-1.5">
				<Label for="pay-date">Tanggal Bayar</Label>
				<TextField id="pay-date" type="date" bind:value={paymentDate} required />
			</div>

			<div class="space-y-1.5">
				<Label for="pay-method">Metode Pembayaran</Label>
				<Combobox
					id="pay-method"
					options={paymentMethodOptions}
					value={paymentMethod}
					onValueChange={(val) => {
						if (typeof val === 'string') {
							paymentMethod = val as PurchasePaymentMethod;
						}
					}}
					labels={{
						placeholder: 'Pilih metode...',
						searchPlaceholder: 'Cari metode...',
						empty: 'Tidak ditemukan.'
					}}
				/>
			</div>
		</div>

		<div class="space-y-1.5">
			<div class="flex items-center justify-between">
				<Label for="pay-amount">Nominal Pembayaran</Label>
				<button
					type="button"
					class="text-xs font-medium text-primary hover:underline"
					onclick={() => (amountNum = remainingAmount)}
				>
					Lunasi ({formatIdr(remainingAmount)})
				</button>
			</div>
			<NumberField
				id="pay-amount"
				bind:value={amountNum}
				thousandSeparator
				placeholder="0"
				classes={{ input: 'text-right tabular-nums' }}
				required
			>
				{#snippet prefix()}
					<span class="text-xs font-medium text-foreground-subtle">Rp</span>
				{/snippet}
			</NumberField>
		</div>

		<div class="space-y-1.5">
			<Label for="pay-ref">No. Referensi / Bukti Transfer (Opsional)</Label>
			<TextField id="pay-ref" bind:value={referenceNumber} placeholder="Contoh: BCA-88291002" />
		</div>

		<div class="space-y-1.5">
			<Label for="pay-notes">Catatan (Opsional)</Label>
			<Textarea
				id="pay-notes"
				bind:value={notes}
				rows={2}
				placeholder="Misal: DP tahap 1 atau pelunasan giro..."
			/>
		</div>

		{#if errorMessage}
			<HelperText invalid class="text-xs">{errorMessage}</HelperText>
		{:else}
			<Typography variant="small" class="text-foreground-subtle">
				Pembayaran partial akan mengubah status menjadi Sebagian, atau Lunas jika sisa hutang Rp 0.
			</Typography>
		{/if}

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={isPaying}>
				Batal
			</Button>
			<Button type="submit" isLoading={isPaying}>Simpan Pembayaran</Button>
		</div>
	</form>
</Dialog>
