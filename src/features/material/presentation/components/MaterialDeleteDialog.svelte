<script lang="ts">
	import { Button } from 'dystopia-linear-lib/components/button';
	import { Dialog } from 'dystopia-linear-lib/components/dialog';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { MaterialDeleteTarget } from '../hooks/use-material-page.svelte';

	interface MaterialDeleteDialogProps {
		open: boolean;
		target: MaterialDeleteTarget | null;
		isDeleting?: boolean;
		onConfirm: () => void;
	}

	let {
		open = $bindable(false),
		target,
		isDeleting = false,
		onConfirm
	}: MaterialDeleteDialogProps = $props();

	const titleText = $derived(
		target?.kind === 'product' ? 'Hapus Produk Induk' : 'Hapus Varian SKU'
	);

	const descriptionText = $derived.by(() => {
		if (!target) return '';
		if (target.kind === 'product') {
			return `Grup produk "${target.item.name}" akan dihapus permanen. Pastikan seluruh item material di dalamnya sudah dihapus terlebih dahulu.`;
		}
		return `Varian SKU "${target.item.sku}" (${target.item.productName} — ${target.item.variantName}) akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan.`;
	});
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
		>
			<IconTrash2 class="size-5" />
		</span>
		<span>{titleText}</span>
	{/snippet}
	{#snippet description()}
		{descriptionText}
	{/snippet}

	<div class="mt-2 flex justify-end gap-cozy">
		<Button type="button" variant="outline" disabled={isDeleting} onclick={() => (open = false)}>
			Batal
		</Button>
		<Button
			type="button"
			class="bg-danger text-white hover:bg-danger/90"
			isLoading={isDeleting}
			disabled={isDeleting}
			onclick={onConfirm}
		>
			Hapus
		</Button>
	</div>
</Dialog>
