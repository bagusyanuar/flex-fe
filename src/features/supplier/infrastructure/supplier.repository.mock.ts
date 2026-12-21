import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	Supplier,
	SupplierFormInput,
	SupplierListParams,
	SupplierListResult,
	SupplierLookupItem,
	SupplierStatus
} from '../domain/supplier.entity';
import type { SupplierRepository } from '../domain/supplier.repository';

const MOCK_DELAY_MS = 200;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const now = new Date();

const INITIAL_SUPPLIERS: Supplier[] = [
	{
		id: '30000000-0000-4000-8000-000000000001',
		name: 'PT Surya Media Grafika',
		phone: '0812-3456-7890',
		address: 'Jl. Mangga Dua Raya No. 45, Jakarta Pusat',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000002',
		name: 'CV Bintang Tinta Nusantara',
		phone: '0813-9876-5432',
		address: 'Kawasan Industri Jababeka Blok C-12, Cikarang',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000003',
		name: 'UD Jaya Sticker Mandiri',
		phone: '0857-2233-4455',
		address: 'Jl. Rungkut Industri III No. 18, Surabaya',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000004',
		name: 'PT Kertas & Board Sentosa',
		phone: '0811-7788-9900',
		address: 'Jl. Soekarno Hatta No. 310, Bandung',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000005',
		name: 'CV Aneka Finishing Digital',
		phone: '0819-3344-5566',
		address: 'Jl. Kaligawe Raya KM 5, Semarang',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000006',
		name: 'PT Prima Import Media',
		phone: '0812-6677-8899',
		address: 'Pergudangan Bandara Mas Blok A-8, Tangerang',
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockSupplierRepository implements SupplierRepository {
	private items: Supplier[] = structuredClone(INITIAL_SUPPLIERS);

	async list(params: SupplierListParams = {}): Promise<Result<SupplierListResult>> {
		await sleep(MOCK_DELAY_MS);

		const page = params.page ?? 1;
		const perPage = params.perPage ?? 10;
		const search = params.search?.trim().toLowerCase() ?? '';
		const statusFilter = params.status;

		let filtered = this.items;

		if (statusFilter && statusFilter !== 'ALL') {
			filtered = filtered.filter((item) => item.status === statusFilter);
		}

		if (search) {
			filtered = filtered.filter(
				(item) =>
					item.name.toLowerCase().includes(search) ||
					(item.phone?.toLowerCase().includes(search) ?? false) ||
					(item.address?.toLowerCase().includes(search) ?? false)
			);
		}

		const totalData = filtered.length;
		const totalPages = Math.max(1, Math.ceil(totalData / perPage));
		const safePage = Math.min(page, totalPages);
		const start = (safePage - 1) * perPage;
		const paged = filtered.slice(start, start + perPage);

		return ok({
			items: paged,
			meta: {
				page: safePage,
				perPage,
				totalData,
				totalPages: totalData === 0 ? 0 : totalPages
			}
		});
	}

	async lookup(search = ''): Promise<Result<SupplierLookupItem[]>> {
		await sleep(100);
		const q = search.trim().toLowerCase();
		const active = this.items.filter(
			(item) => item.status === 'ACTIVE' && (!q || item.name.toLowerCase().includes(q))
		);

		return ok(
			active.map((item) => ({
				id: item.id,
				name: item.name
			}))
		);
	}

	async create(input: SupplierFormInput): Promise<Result<Supplier>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some(
			(item) => item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama supplier "${input.name}" sudah terdaftar.`, 'DUPLICATE_NAME', 409)
			);
		}

		const timestamp = new Date();
		const created: Supplier = {
			id: crypto.randomUUID(),
			name: input.name,
			phone: input.phone || null,
			address: input.address || null,
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		};

		this.items = [created, ...this.items];
		return ok(created);
	}

	async update(id: string, input: SupplierFormInput): Promise<Result<Supplier>> {
		await sleep(MOCK_DELAY_MS);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Supplier tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const duplicate = this.items.some(
			(item) => item.id !== id && item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama supplier "${input.name}" sudah terdaftar.`, 'DUPLICATE_NAME', 409)
			);
		}

		const updated: Supplier = {
			...this.items[index],
			name: input.name,
			phone: input.phone || null,
			address: input.address || null,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async updateStatus(id: string, status: SupplierStatus): Promise<Result<Supplier>> {
		await sleep(150);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Supplier tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const updated: Supplier = {
			...this.items[index],
			status,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async delete(id: string): Promise<Result<void>> {
		await sleep(MOCK_DELAY_MS);

		const target = this.items.find((item) => item.id === id);
		if (!target) {
			return err(new AppError('Supplier tidak ditemukan.', 'NOT_FOUND', 404));
		}

		if (target.name === 'PT Surya Media Grafika') {
			return err(
				new AppError(
					`Supplier "${target.name}" tidak dapat dihapus karena masih memiliki riwayat transaksi pembelian.`,
					'SUPPLIER_IN_USE',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
