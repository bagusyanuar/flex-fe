import IconBarChart3 from '~icons/lucide/bar-chart-3';
import IconBoxes from '~icons/lucide/boxes';
import IconClipboardCheck from '~icons/lucide/clipboard-check';
import IconHistory from '~icons/lucide/history';
import IconLayoutDashboard from '~icons/lucide/layout-dashboard';
import IconReceipt from '~icons/lucide/receipt';
import IconSettings from '~icons/lucide/settings';
import IconShoppingCart from '~icons/lucide/shopping-cart';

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
		label: 'TRANSAKSI',
		entries: [
			{
				title: 'Pembelian',
				href: '/purchasing',
				icon: IconShoppingCart,
				keywords: ['purchase', 'pembelian', 'hutang', 'ap', 'supplier']
			},
			{
				title: 'Penjualan',
				href: '/sales',
				icon: IconReceipt,
				keywords: ['sales', 'penjualan', 'b2b', 'piutang', 'ar', 'customer']
			}
		]
	},
	{
		label: 'STOK',
		entries: [
			{
				title: 'Stok Bahan',
				href: '/inventory',
				icon: IconBoxes,
				keywords: ['stok', 'gudang', 'bahan', 'on hand', 'low stock']
			},
			{
				title: 'Kartu Stok',
				href: '/inventory/ledger',
				icon: IconHistory,
				keywords: ['kartu stok', 'ledger', 'mutasi', 'riwayat']
			},
			{
				title: 'Opname & Penyesuaian',
				href: '/inventory/opname',
				icon: IconClipboardCheck,
				keywords: ['opname', 'adjustment', 'penyesuaian', 'stok fisik']
			}
		]
	},
	{
		label: 'LAPORAN',
		entries: [
			{
				title: 'Laporan',
				href: '/reports',
				icon: IconBarChart3,
				keywords: ['laporan', 'report', 'rekap', 'hutang', 'piutang', 'stok']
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
				keywords: ['master data', 'material', 'satuan', 'uom', 'supplier', 'customer', 'pengguna']
			}
		]
	}
];
