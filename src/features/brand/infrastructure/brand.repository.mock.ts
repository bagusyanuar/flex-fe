import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	Brand,
	BrandFormInput,
	BrandListParams,
	BrandListResult,
	BrandLookupItem,
	BrandStatus
} from '../domain/brand.entity';
import type { BrandRepository } from '../domain/brand.repository';

const MOCK_DELAY_MS = 200;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const now = new Date();

const INITIAL_BRANDS: Brand[] = [
	{
		id: '20000000-0000-4000-8000-000000000001',
		code: 'RITRAMA',
		name: 'Ritrama',
		description: 'Sticker vinyl dan media cetak self-adhesive standar Eropa',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000002',
		code: 'ORACAL',
		name: 'Oracal',
		description: 'Sticker cutting dan wrapping premium asal Jerman',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000003',
		code: 'MAXDECAL',
		name: 'Maxdecal',
		description: 'Sticker vinyl dan film otomotif serta signage',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000004',
		code: 'CHINA',
		name: 'Flexi China',
		description: 'Bahan spanduk flexi frontlit dan backlit ekonomis',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000005',
		code: 'KOREA',
		name: 'Flexi Korea',
		description: 'Bahan flexi kualitas menengah ke atas dengan permukaan halus',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000006',
		code: 'JERMAN',
		name: 'Flexi Jerman',
		description: 'Bahan flexi heavy duty untuk billboard dan outdoor jangka panjang',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000007',
		code: 'ROLAND',
		name: 'Roland',
		description: 'Tinta eco-solvent dan consumables printer large format',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000008',
		code: 'MIMAKI',
		name: 'Mimaki',
		description: 'Tinta UV, eco-solvent, dan cairan pembersih printhead',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '20000000-0000-4000-8000-000000000009',
		code: 'AVERY',
		name: 'Avery Dennison',
		description: 'Media vinyl wrapping dan fleet graphics (stok lama)',
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockBrandRepository implements BrandRepository {
	private items: Brand[] = structuredClone(INITIAL_BRANDS);

	async list(params: BrandListParams = {}): Promise<Result<BrandListResult>> {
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
					item.code.toLowerCase().includes(search) ||
					item.name.toLowerCase().includes(search) ||
					(item.description?.toLowerCase().includes(search) ?? false)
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

	async lookup(search = ''): Promise<Result<BrandLookupItem[]>> {
		await sleep(100);
		const q = search.trim().toLowerCase();
		const active = this.items.filter(
			(item) =>
				item.status === 'ACTIVE' &&
				(!q || item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q))
		);

		return ok(
			active.map((item) => ({
				id: item.id,
				code: item.code,
				name: item.name
			}))
		);
	}

	async create(input: BrandFormInput): Promise<Result<Brand>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some((item) => item.code.toUpperCase() === input.code);
		if (duplicate) {
			return err(
				new AppError(`Kode merek "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const timestamp = new Date();
		const created: Brand = {
			id: crypto.randomUUID(),
			code: input.code,
			name: input.name,
			description: input.description || null,
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		};

		this.items = [created, ...this.items];
		return ok(created);
	}

	async update(id: string, input: BrandFormInput): Promise<Result<Brand>> {
		await sleep(MOCK_DELAY_MS);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Merek tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const duplicate = this.items.some(
			(item) => item.id !== id && item.code.toUpperCase() === input.code
		);
		if (duplicate) {
			return err(
				new AppError(`Kode merek "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const updated: Brand = {
			...this.items[index],
			code: input.code,
			name: input.name,
			description: input.description || null,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async updateStatus(id: string, status: BrandStatus): Promise<Result<Brand>> {
		await sleep(150);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Merek tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const updated: Brand = {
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
			return err(new AppError('Merek tidak ditemukan.', 'NOT_FOUND', 404));
		}

		if (target.code === 'RITRAMA' || target.code === 'ORACAL') {
			return err(
				new AppError(
					`Merek "${target.name}" tidak dapat dihapus karena masih digunakan oleh produk aktif.`,
					'BRAND_IN_USE',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
