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
		code: 'ROLL',
		name: 'Roll',
		description: 'Satuan gulungan media roll (Flexi, Vinyl, Sticker, Albatros)',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000002',
		code: 'LBR',
		name: 'Lembar',
		description: 'Satuan lembaran media rigid/board (Akrilik, PVC Board, Impraboard)',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000003',
		code: 'DUS',
		name: 'Dus',
		description: 'Kemasan dus besar untuk pembelian grosir dari supplier',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000004',
		code: 'BOX',
		name: 'Box',
		description: 'Kemasan box standar untuk tinta dan consumables',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000005',
		code: 'PACK',
		name: 'Pack',
		description: 'Kemasan pak untuk stiker lembaran atau aksesoris',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000006',
		code: 'RIM',
		name: 'Rim',
		description: 'Satuan 500 lembar untuk media kertas/art paper',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000007',
		code: 'BTL',
		name: 'Botol',
		description: 'Satuan kemasan botol tinta dan cairan pembersih',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000008',
		code: 'PCS',
		name: 'Pcs',
		description: 'Satuan buah atau unit komponen/consumables',
		allowDecimal: false,
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '10000000-0000-4000-8000-000000000009',
		code: 'MTR',
		name: 'Meter',
		description: 'Satuan panjang meter lari (disiapkan untuk kebutuhan eceran)',
		allowDecimal: true,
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

	async lookup(search = ''): Promise<Result<UomLookupItem[]>> {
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
				name: item.name,
				allowDecimal: item.allowDecimal
			}))
		);
	}

	async create(input: UomFormInput): Promise<Result<Uom>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some((item) => item.code.toUpperCase() === input.code);
		if (duplicate) {
			return err(
				new AppError(`Kode satuan "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const timestamp = new Date();
		const created: Uom = {
			id: crypto.randomUUID(),
			code: input.code,
			name: input.name,
			description: input.description || null,
			allowDecimal: input.allowDecimal,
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
			(item) => item.id !== id && item.code.toUpperCase() === input.code
		);
		if (duplicate) {
			return err(
				new AppError(`Kode satuan "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const updated: Uom = {
			...this.items[index],
			code: input.code,
			name: input.name,
			description: input.description || null,
			allowDecimal: input.allowDecimal,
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

		if (target.code === 'ROLL' || target.code === 'LBR') {
			return err(
				new AppError(
					`Satuan "${target.code}" tidak dapat dihapus karena masih digunakan oleh material aktif.`,
					'UOM_IN_USE',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
