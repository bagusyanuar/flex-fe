import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	Uom,
	UomFormInput,
	UomListParams,
	UomListResult,
	UomLookupItem,
	UomStatus
} from '../domain/uom.entity';
import type { UomRepository } from '../domain/uom.repository';

const MOCK_DELAY_MS = 200;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const now = new Date();

const INITIAL_UOMS: Uom[] = [
	{
		id: '10000000-0000-4000-8000-000000000001',
		name: 'Roll',
		description: 'Satuan gulungan media roll (Flexi, Vinyl, Sticker, Albatros)',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000002',
		name: 'Lembar',
		description: 'Satuan lembaran media rigid/board (Akrilik, PVC Board, Impraboard)',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000003',
		name: 'Dus',
		description: 'Kemasan dus besar untuk pembelian grosir dari supplier',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000004',
		name: 'Box',
		description: 'Kemasan box standar untuk tinta dan consumables',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000005',
		name: 'Pack',
		description: 'Kemasan pak untuk stiker lembaran atau aksesoris',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000006',
		name: 'Rim',
		description: 'Satuan 500 lembar untuk media kertas/art paper',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000007',
		name: 'Botol',
		description: 'Satuan kemasan botol tinta dan cairan pembersih',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000008',
		name: 'Pcs',
		description: 'Satuan buah atau unit komponen/consumables',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000009',
		name: 'Meter',
		description: 'Satuan panjang meter lari (disiapkan untuk kebutuhan eceran)',
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockUomRepository implements UomRepository {
	private items: Uom[] = structuredClone(INITIAL_UOMS);

	async list(params: UomListParams = {}): Promise<Result<UomListResult>> {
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

	async lookup(search = ''): Promise<Result<UomLookupItem[]>> {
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

	async create(input: UomFormInput): Promise<Result<Uom>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some(
			(item) => item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama satuan "${input.name}" sudah digunakan.`, 'DUPLICATE_NAME', 409)
			);
		}

		const timestamp = new Date();
		const created: Uom = {
			id: crypto.randomUUID(),
			name: input.name,
			description: input.description || null,
			status: 'ACTIVE',
			createdAt: timestamp,
			updatedAt: timestamp
		};

		this.items = [created, ...this.items];
		return ok(created);
	}

	async update(id: string, input: UomFormInput): Promise<Result<Uom>> {
		await sleep(MOCK_DELAY_MS);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Satuan tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const duplicate = this.items.some(
			(item) => item.id !== id && item.name.toLowerCase() === input.name.toLowerCase()
		);
		if (duplicate) {
			return err(
				new AppError(`Nama satuan "${input.name}" sudah digunakan.`, 'DUPLICATE_NAME', 409)
			);
		}

		const updated: Uom = {
			...this.items[index],
			name: input.name,
			description: input.description || null,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async updateStatus(id: string, status: UomStatus): Promise<Result<Uom>> {
		await sleep(150);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Satuan tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const updated: Uom = {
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
			return err(new AppError('Satuan tidak ditemukan.', 'NOT_FOUND', 404));
		}

		if (target.name === 'Roll' || target.name === 'Lembar') {
			return err(
				new AppError(
					`Satuan "${target.name}" tidak dapat dihapus karena masih digunakan oleh material aktif.`,
					'UOM_IN_USE',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
