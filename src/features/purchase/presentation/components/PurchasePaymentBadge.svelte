<script lang="ts">
	import IconAlertCircle from '~icons/lucide/alert-circle';
	import IconCheckCircle2 from '~icons/lucide/check-circle-2';
	import IconClock from '~icons/lucide/clock';
	import type { PurchasePaymentStatus } from '../../domain/purchase.entity';
	import { PURCHASE_PAYMENT_STATUS_META } from '../utils/purchase-format';

	interface Props {
		status: PurchasePaymentStatus;
	}

	let { status }: Props = $props();
	const meta = $derived(PURCHASE_PAYMENT_STATUS_META[status]);

	const toneClasses = $derived(
		status === 'PAID'
			? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300'
			: status === 'PARTIAL'
				? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300'
				: 'border-red-500/30 bg-red-500/10 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300'
	);
</script>

<span
	class={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${toneClasses}`}
>
	{#if status === 'PAID'}
		<IconCheckCircle2 class="size-3.5 shrink-0" />
	{:else if status === 'PARTIAL'}
		<IconClock class="size-3.5 shrink-0" />
	{:else}
		<IconAlertCircle class="size-3.5 shrink-0" />
	{/if}
	<span>{meta.label}</span>
</span>
