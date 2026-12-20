import IconLayoutDashboard from '~icons/lucide/layout-dashboard';
import IconBoxes from '~icons/lucide/boxes';
import IconShoppingCart from '~icons/lucide/shopping-cart';
import IconReceipt from '~icons/lucide/receipt';
import IconSettings from '~icons/lucide/settings';

import type { NavSection } from '$lib/components/ui/sidebar/sidebar.types';

export const appNavSections: NavSection[] = [
	{
		label: '',
		entries: [
			{
				title: 'Dashboard',
				href: '/dashboard',
				icon: IconLayoutDashboard
			}
		]
	},
	{
		label: 'OPERASIONAL',
		entries: [
			{
				title: 'Inventory',
				href: '/inventory',
				icon: IconBoxes,
				keywords: ['stok', 'gudang', 'bahan', 'roll', 'remnant', 'opname']
			},
			{
				title: 'Pembelian',
				href: '/purchasing',
				icon: IconShoppingCart,
				keywords: ['po', 'purchase order', 'grn', 'penerimaan', 'supplier']
			},
			{
				title: 'Penjualan',
				href: '/sales',
				icon: IconReceipt,
				keywords: ['so', 'sales order', 'surat jalan', 'invoice', 'piutang', 'customer']
			}
		]
	},
	{
		label: 'SISTEM',
		entries: [
			{
				title: 'Pengaturan',
				href: '/settings',
				icon: IconSettings,
				keywords: ['master data', 'satuan', 'uom', 'gudang', 'pengguna']
			}
		]
	}
];
