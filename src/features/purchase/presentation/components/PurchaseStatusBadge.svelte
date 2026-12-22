<script lang="ts">
	import { Badge } from 'dystopia-linear-lib/components/badge';
	import type { PurchaseStatus } from '../../domain/purchase.entity';
	import { PURCHASE_STATUS_META } from '../utils/purchase-format';

	interface Props {
		status: PurchaseStatus;
	}

	let { status }: Props = $props();
	const meta = $derived(PURCHASE_STATUS_META[status]);
</script>

<Badge variant={meta.variant} size="sm">{meta.label}</Badge>
