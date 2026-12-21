import type { Component } from 'svelte';
import IconBuilding2 from '~icons/lucide/building-2';
import IconLayers from '~icons/lucide/layers';
import IconRuler from '~icons/lucide/ruler';
import IconShieldCheck from '~icons/lucide/shield-check';
import IconTruck from '~icons/lucide/truck';
import IconUsers from '~icons/lucide/users';
import type { CommandPaletteItem } from '$lib/components/layout/command-palette';

export interface SettingsHubItem {
	id: string;
	title: string;
	description: string;
	href: string;
	icon: Component<{ class?: string }>;
	keywords: string[];
}

export interface SettingsHubGroup {
	id: string;
	title: string;
	description: string;
	items: SettingsHubItem[];
}

export const settingsHubGroups: SettingsHubGroup[] = [
	{
		id: 'materials',
		title: 'Master Bahan & Satuan',
		description: 'Kelola katalog bahan digital printing beserta satuan dan rasio konversinya.',
		items: [
			{
				id: 'settings:materials',
				title: 'Material & Varian',
				description:
					'Katalog media roll, lembaran, tinta, kategori, brand, spesifikasi teknis, dan batas stok minimum.',
				href: '/settings/materials',
				icon: IconLayers,
				keywords: ['material', 'bahan', 'roll', 'lembar', 'tinta', 'kategori', 'brand', 'sku']
			},
			{
				id: 'settings:uom',
				title: 'Satuan (UoM) & Konversi',
				description:
					'Definisi satuan dasar dan rasio konversi satuan beli maupun jual antar kemasan.',
				href: '/settings/uom',
				icon: IconRuler,
				keywords: ['satuan', 'uom', 'konversi', 'roll', 'dus', 'box', 'lembar']
			}
		]
	},
	{
		id: 'partners',
		title: 'Mitra Bisnis',
		description: 'Daftar pemasok bahan dan pelanggan B2B yang terhubung ke transaksi.',
		items: [
			{
				id: 'settings:suppliers',
				title: 'Supplier',
				description:
					'Profil supplier atau importir bahan, kontak PIC, dan termin pembayaran standar.',
				href: '/settings/suppliers',
				icon: IconTruck,
				keywords: ['supplier', 'pemasok', 'vendor', 'importir', 'termin']
			},
			{
				id: 'settings:customers',
				title: 'Customer B2B',
				description:
					'Profil percetakan, advertising, dan reseller beserta alamat pengiriman dan termin.',
				href: '/settings/customers',
				icon: IconBuilding2,
				keywords: ['customer', 'pelanggan', 'b2b', 'percetakan', 'reseller']
			}
		]
	},
	{
		id: 'access',
		title: 'Pengguna & Hak Akses',
		description: 'Pengelolaan akun staf operasional serta pembatasan akses berbasis peran.',
		items: [
			{
				id: 'settings:users',
				title: 'Pengguna',
				description:
					'Kelola akun pengguna, status aktif atau nonaktif, serta reset password oleh admin.',
				href: '/settings/users',
				icon: IconUsers,
				keywords: ['user', 'pengguna', 'akun', 'reset password', 'staf']
			},
			{
				id: 'settings:roles',
				title: 'Role & Hak Akses',
				description: 'Konfigurasi peran pengguna dan matriks izin akses modul (RBAC).',
				href: '/settings/roles',
				icon: IconShieldCheck,
				keywords: ['role', 'rbac', 'permission', 'hak akses', 'izin']
			}
		]
	}
];

export function findSettingsHubItem(href: string): SettingsHubItem | undefined {
	for (const group of settingsHubGroups) {
		const found = group.items.find((item) => item.href === href);
		if (found) return found;
	}
	return undefined;
}

export function buildSettingsCommandItems(
	onNavigate: (href: string) => void
): CommandPaletteItem[] {
	return settingsHubGroups.flatMap((group) =>
		group.items.map((item) => ({
			id: item.id,
			title: `Pengaturan: ${item.title}`,
			group: 'PENGATURAN',
			keywords: item.keywords,
			icon: item.icon,
			onSelect: () => onNavigate(item.href)
		}))
	);
}
