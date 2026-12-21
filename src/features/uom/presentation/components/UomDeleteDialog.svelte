<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { Uom } from '../../domain/uom.entity';

	interface UomDeleteDialogProps {
		open: boolean;
		uom: Uom | null;
		isDeleting: boolean;
		onConfirm: () => void;
	}

	let { open = $bindable(false), uom, isDeleting, onConfirm }: UomDeleteDialogProps = $props();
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
		Hapus Satuan
	{/snippet}
	{#snippet description()}
		Tindakan ini akan menghapus satuan dari daftar aktif.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Apakah Anda yakin ingin menghapus satuan
			<strong class="font-semibold text-foreground">{uom?.name}</strong>? Satuan yang
			masih digunakan oleh material aktif akan ditolak oleh sistem.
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
				Hapus Satuan
			</Button>
		</div>
	</div>
</Dialog>
