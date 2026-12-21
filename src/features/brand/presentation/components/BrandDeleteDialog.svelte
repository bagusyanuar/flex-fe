<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { Brand } from '../../domain/brand.entity';

	interface BrandDeleteDialogProps {
		open: boolean;
		brand: Brand | null;
		isDeleting: boolean;
		onConfirm: () => void;
	}

	let { open = $bindable(false), brand, isDeleting, onConfirm }: BrandDeleteDialogProps = $props();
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
		Hapus Merek
	{/snippet}
	{#snippet description()}
		Tindakan ini akan menghapus merek dari daftar aktif.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Apakah Anda yakin ingin menghapus merek
			<strong class="font-semibold text-foreground">{brand?.name}</strong>? Merek
			yang masih digunakan oleh produk aktif akan ditolak oleh sistem.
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
				Hapus Merek
			</Button>
		</div>
	</div>
</Dialog>
