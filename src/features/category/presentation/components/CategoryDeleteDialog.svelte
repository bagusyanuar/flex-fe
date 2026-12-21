<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import { Typography } from 'dystopia-linear-lib/components/typography';
	import type { Category } from '../../domain/category.entity';

	interface CategoryDeleteDialogProps {
		open: boolean;
		category: Category | null;
		isDeleting: boolean;
		onConfirm: () => void;
	}

	let {
		open = $bindable(false),
		category,
		isDeleting,
		onConfirm
	}: CategoryDeleteDialogProps = $props();
</script>

<Dialog bind:open classes={{ trigger: 'hidden', overlay: 'bg-overlay! backdrop-blur-sm' }}>
	{#snippet trigger()}{/snippet}
	{#snippet title()}Hapus Kategori{/snippet}
	{#snippet description()}
		Tindakan ini akan menghapus kategori dari daftar aktif.
	{/snippet}

	<div class="space-y-4">
		<Typography variant="body" as="p">
			Apakah Anda yakin ingin menghapus kategori
			<strong class="font-semibold text-foreground">{category?.name} ({category?.code})</strong>?
			Kategori yang masih memiliki sub-kategori atau produk aktif akan ditolak oleh sistem.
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
				Hapus Kategori
			</Button>
		</div>
	</div>
</Dialog>
