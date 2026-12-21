<script lang="ts">
	import { Dropdown } from 'dystopia-linear-lib/components/dropdown';
	import { Separator } from 'dystopia-linear-lib/components/separator';
	import IconEllipsisVertical from '~icons/lucide/ellipsis-vertical';
	import IconPencil from '~icons/lucide/pencil';
	import IconPower from '~icons/lucide/power';
	import IconTrash2 from '~icons/lucide/trash-2';
	import type { Customer } from '../../domain/customer.entity';

	interface CustomerRowActionsProps {
		customer: Customer;
		isTogglingStatus: boolean;
		onEdit: (customer: Customer) => void;
		onToggleStatus: (customer: Customer) => void;
		onDelete: (customer: Customer) => void;
	}

	let { customer, isTogglingStatus, onEdit, onToggleStatus, onDelete }: CustomerRowActionsProps =
		$props();

	let open = $state(false);
</script>

<Dropdown
	bind:open
	placement="bottom-end"
	offset={6}
	aria-label={`Aksi untuk ${customer.name}`}
	classes={{
		trigger:
			'size-8! shrink-0 items-center justify-center rounded-md border-0! bg-transparent! p-0! text-foreground-subtle shadow-none! hover:bg-surface-hover! hover:text-foreground!',
		content: 'w-36! p-1!'
	}}
>
	{#snippet trigger()}
		<IconEllipsisVertical class="size-4" />
	{/snippet}

	<div class="flex flex-col gap-0.5">
		<button
			type="button"
			onclick={() => {
				open = false;
				onEdit(customer);
			}}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
		>
			<IconPencil class="size-3.5 shrink-0 text-foreground-subtle" />
			<span>Edit</span>
		</button>
		<button
			type="button"
			disabled={isTogglingStatus}
			onclick={() => {
				open = false;
				onToggleStatus(customer);
			}}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
		>
			<IconPower class="size-3.5 shrink-0 text-foreground-subtle" />
			<span>{customer.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}</span>
		</button>
		<Separator class="my-0.5" />
		<button
			type="button"
			onclick={() => {
				open = false;
				onDelete(customer);
			}}
			class="flex w-full cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left text-xs font-medium text-danger transition-colors hover:bg-surface-hover"
		>
			<IconTrash2 class="size-3.5 shrink-0" />
			<span>Hapus</span>
		</button>
	</div>
</Dropdown>
