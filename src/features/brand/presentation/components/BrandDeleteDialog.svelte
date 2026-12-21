<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import type { Brand } from '../../domain/brand.entity';

	interface BrandDeleteDialogProps {
		open: boolean;
		brand: Brand | null;
		isDeleting: boolean;
		onConfirm: () => void;
	}

	let { open = $bindable(false), brand, isDeleting, onConfirm }: BrandDeleteDialogProps = $props();
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}Hapus Merek{/snippet}
	{#snippet description()}
		Tindakan ini akan menghapus merek dari daftar aktif.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Apakah Anda yakin ingin menghapus merek
			<strong class="font-semibold text-foreground">{brand?.name} ({brand?.code})</strong>? Merek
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
