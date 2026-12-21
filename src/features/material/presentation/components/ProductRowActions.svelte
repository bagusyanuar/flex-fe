<script lang="ts">
	import { Dropdown } from 'dystopia-linear-lib/components/dropdown';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import IconEllipsisVertical from '~icons/lucide/ellipsis-vertical';
	import IconEye from '~icons/lucide/eye';
	import IconPencil from '~icons/lucide/pencil';
	import IconPower from '~icons/lucide/power';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { ProductSummary } from '../../domain/material.entity';

	interface ProductRowActionsProps {
		product: ProductSummary;
		isTogglingStatus?: boolean;
		onViewDetail: (product: ProductSummary) => void;
		onEdit: (product: ProductSummary) => void;
		onToggleStatus: (product: ProductSummary) => void;
		onDelete: (product: ProductSummary) => void;
	}

	let {
		product,
		isTogglingStatus = false,
		onViewDetail,
		onEdit,
		onToggleStatus,
		onDelete
	}: ProductRowActionsProps = $props();

	let open = $state(false);

	function handleViewDetail(): void {
		open = false;
		onViewDetail(product);
	}

	function handleEdit(): void {
		open = false;
		onEdit(product);
	}

	function handleToggleStatus(): void {
		open = false;
		onToggleStatus(product);
	}

	function handleDelete(): void {
		open = false;
		onDelete(product);
	}
</script>

<Dropdown
	bind:open
	placement="bottom-end"
	classes={{
		trigger:
			'size-8! min-w-0! justify-center! rounded-md! border-0! bg-transparent! p-0! text-foreground-muted! shadow-none! hover:bg-surface-hover! hover:text-foreground!',
		content: 'w-40! p-1!'
	}}
>
	{#snippet trigger()}
		<IconEllipsisVertical class="size-4" />
		<span class="sr-only">Aksi produk {product.name}</span>
	{/snippet}

	<div class="flex flex-col gap-0.5">
		<button
			type="button"
			onclick={handleViewDetail}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		>
			<IconEye class="size-3.5 text-foreground-muted" />
			<span>Lihat Varian</span>
		</button>

		<button
			type="button"
			onclick={handleEdit}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		>
			<IconPencil class="size-3.5 text-foreground-muted" />
			<span>Edit Produk</span>
		</button>

		<button
			type="button"
			disabled={isTogglingStatus}
			onclick={handleToggleStatus}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
		>
			<IconPower class="size-3.5 text-foreground-muted" />
			<span>{product.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}</span>
		</button>

		<Separator class="my-0.5" />

		<button
			type="button"
			onclick={handleDelete}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 text-left text-xs font-medium text-danger transition-colors hover:bg-danger/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		>
			<IconTrash2 class="size-3.5" />
			<span>Hapus</span>
		</button>
	</div>
</Dropdown>
