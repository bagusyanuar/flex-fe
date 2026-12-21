import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	Customer,
	CustomerFormInput,
	CustomerListParams,
	CustomerListResult,
	CustomerLookupItem,
	CustomerStatus
} from '../domain/customer.entity';
import type { CustomerRepository } from '../domain/customer.repository';

const MOCK_DELAY_MS = 200;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const now = new Date();

const INITIAL_CUSTOMERS: Customer[] = [
	{
		id: '40000000-0000-4000-8000-000000000001',
		name: 'Percetakan Mega Warna',
		phone: '0812-8899-1122',
		address: 'Jl. Percetakan Negara No. 22, Jakarta Pusat',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000002',
		name: 'CV Kreasi Reklame Mandiri',
		phone: '0813-4455-6677',
		address: 'Jl. Ahmad Yani No. 114, Bekasi',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000003',
		name: 'Studio Print & Signage Jaya',
		phone: '0856-7788-2233',
		address: 'Jl. Margonda Raya No. 89, Depok',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000004',
		name: 'PT Grafika Nusantara Advertising',
		phone: '0811-2233-4455',
		address: 'Jl. Daan Mogot KM 11, Jakarta Barat',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000005',
		name: 'Toko Bahan Banner Sejahtera',
		phone: '0818-9900-3344',
		address: 'Jl. Raya Serpong No. 51, Tangerang Selatan',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '40000000-0000-4000-8000-000000000006',
		name: 'CV Digital Express Lama',
		phone: '0812-5544-3322',
		address: 'Jl. Veteran No. 14, Bogor',
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockCustomerRepository implements CustomerRepository {
	private items: Customer[] = structuredClone(INITIAL_CUSTOMERS);

	async list(params: CustomerListParams = {}): Promise<Result<CustomerListResult>> {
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

	async lookup(search = ''): Promise<Result<CustomerLookupItem[]>> {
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

	async create(input: CustomerFormInput): Promise<Result<Customer>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some(
			(item) => item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama customer "${input.name}" sudah terdaftar.`, 'DUPLICATE_NAME', 409)
			);
		}

		const timestamp = new Date();
		const created: Customer = {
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

	async update(id: string, input: CustomerFormInput): Promise<Result<Customer>> {
		await sleep(MOCK_DELAY_MS);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Customer tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const duplicate = this.items.some(
			(item) => item.id !== id && item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama customer "${input.name}" sudah terdaftar.`, 'DUPLICATE_NAME', 409)
			);
		}

		const updated: Customer = {
			...this.items[index],
			name: input.name,
			phone: input.phone || null,
			address: input.address || null,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async updateStatus(id: string, status: CustomerStatus): Promise<Result<Customer>> {
		await sleep(150);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Customer tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const updated: Customer = {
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
			return err(new AppError('Customer tidak ditemukan.', 'NOT_FOUND', 404));
		}

		if (target.name === 'Percetakan Mega Warna') {
			return err(
				new AppError(
					`Customer "${target.name}" tidak dapat dihapus karena masih memiliki riwayat transaksi penjualan.`,
					'CUSTOMER_IN_USE',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
