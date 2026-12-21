<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { Customer } from '../../domain/customer.entity';

	interface CustomerDeleteDialogProps {
		open: boolean;
		customer: Customer | null;
		isDeleting: boolean;
		onConfirm: () => void;
	}

	let {
		open = $bindable(false),
		customer,
		isDeleting,
		onConfirm
	}: CustomerDeleteDialogProps = $props();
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
			<IconTrash2 class="size-5" />
		</span>
		Hapus Customer
	{/snippet}
	{#snippet description()}
		Tindakan ini akan menghapus customer dari daftar aktif.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Apakah Anda yakin ingin menghapus customer
			<strong class="font-semibold text-foreground">{customer?.name}</strong>? Customer yang masih
			memiliki riwayat transaksi penjualan akan ditolak oleh sistem.
		</Typography>

		<div class="flex justify-end gap-cozy pt-2">
			<Button type="button" variant="ghost" onclick={() => (open = false)} disabled={isDeleting}>
				Batal
			</Button>
			<Button
				type="button"
				class="bg-danger text-white hover:bg-danger/90"
				isLoading={isDeleting}
				disabled={isDeleting}
				onclick={onConfirm}
			>
				Hapus Customer
			</Button>
		</div>
	</div>
</Dialog>
