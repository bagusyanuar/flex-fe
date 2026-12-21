import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	Category,
	CategoryFormInput,
	CategoryListParams,
	CategoryListResult,
	CategoryLookupItem,
	CategoryStatus
} from '../domain/category.entity';
import type { CategoryRepository } from '../domain/category.repository';

const MOCK_DELAY_MS = 200;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

const now = new Date();

const INITIAL_CATEGORIES: Category[] = [
	{
		id: '30000000-0000-4000-8000-000000000001',
		parentId: null,
		parentName: null,
		code: 'MEDIA-ROLL',
		name: 'Media Roll',
		description: 'Kategori induk untuk seluruh bahan cetak gulungan/roll',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000002',
		parentId: '30000000-0000-4000-8000-000000000001',
		parentName: 'Media Roll',
		code: 'FLEXI-BANNER',
		name: 'Flexi & Banner',
		description: 'Bahan spanduk frontlit, backlit, dan korea/china/jerman',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000003',
		parentId: '30000000-0000-4000-8000-000000000001',
		parentName: 'Media Roll',
		code: 'STICKER-VINYL',
		name: 'Sticker Vinyl',
		description: 'Sticker ritrama, oracal, maxdecal, dan one way vision',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000004',
		parentId: null,
		parentName: null,
		code: 'MEDIA-SHEET',
		name: 'Media Lembaran / Board',
		description: 'Kategori induk bahan lembaran rigid dan karton',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000005',
		parentId: '30000000-0000-4000-8000-000000000004',
		parentName: 'Media Lembaran / Board',
		code: 'AKRILIK',
		name: 'Akrilik Sheet',
		description: 'Lembaran akrilik bening, susu, dan warna berbagai ketebalan',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000006',
		parentId: '30000000-0000-4000-8000-000000000004',
		parentName: 'Media Lembaran / Board',
		code: 'PVC-BOARD',
		name: 'PVC & Impraboard',
		description: 'Papan PVC foam board dan impraboard',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000007',
		parentId: null,
		parentName: null,
		code: 'TINTA',
		name: 'Tinta & Cairan',
		description: 'Kategori induk tinta printer digital dan cleaning solution',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000008',
		parentId: '30000000-0000-4000-8000-000000000007',
		parentName: 'Tinta & Cairan',
		code: 'ECO-SOLVENT',
		name: 'Tinta Eco-Solvent',
		description: 'Tinta eco-solvent CMYK untuk printhead DX5, XP600, i3200',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000009',
		parentId: null,
		parentName: null,
		code: 'CONSUMABLES',
		name: 'Consumables & Finishing',
		description: 'Mata ayam, laminating film, lem, dan perlengkapan finishing',
		status: 'ACTIVE',
		createdAt: now,
		updatedAt: now
	},
	{
		id: '30000000-0000-4000-8000-000000000010',
		parentId: '30000000-0000-4000-8000-000000000007',
		parentName: 'Tinta & Cairan',
		code: 'SOLVENT-LAMA',
		name: 'Tinta Solvent Konvensional',
		description: 'Kategori tinta solvent seri lama (diarsipkan)',
		status: 'INACTIVE',
		createdAt: now,
		updatedAt: now
	}
];

export class MockCategoryRepository implements CategoryRepository {
	private items: Category[] = structuredClone(INITIAL_CATEGORIES);

	private resolveParentName(parentId: string | null): string | null {
		if (!parentId) return null;
		return this.items.find((item) => item.id === parentId)?.name ?? null;
	}

	private isCircularParent(categoryId: string, candidateParentId: string | null): boolean {
		let currentId = candidateParentId;
		const visited = new Set<string>([categoryId]);

		while (currentId) {
			if (visited.has(currentId)) return true;
			visited.add(currentId);
			const parent = this.items.find((item) => item.id === currentId);
			currentId = parent?.parentId ?? null;
		}
		return false;
	}

	async list(params: CategoryListParams = {}): Promise<Result<CategoryListResult>> {
		await sleep(MOCK_DELAY_MS);

		const page = params.page ?? 1;
		const perPage = params.perPage ?? 10;
		const search = params.search?.trim().toLowerCase() ?? '';
		const statusFilter = params.status;

		let filtered = this.items.map((item) => ({
			...item,
			parentName: this.resolveParentName(item.parentId)
		}));

		if (statusFilter && statusFilter !== 'ALL') {
			filtered = filtered.filter((item) => item.status === statusFilter);
		}

		if (params.parentId) {
			filtered = filtered.filter((item) => item.parentId === params.parentId);
		}

		if (search) {
			filtered = filtered.filter(
				(item) =>
					item.code.toLowerCase().includes(search) ||
					item.name.toLowerCase().includes(search) ||
					(item.parentName?.toLowerCase().includes(search) ?? false) ||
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

	async lookup(search = ''): Promise<Result<CategoryLookupItem[]>> {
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
				parentId: item.parentId,
				code: item.code,
				name: item.name
			}))
		);
	}

	async create(input: CategoryFormInput): Promise<Result<Category>> {
		await sleep(MOCK_DELAY_MS);

		const duplicate = this.items.some((item) => item.code.toUpperCase() === input.code);
		if (duplicate) {
			return err(
				new AppError(`Kode kategori "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const parentId = input.parentId || null;
		const timestamp = new Date();
		const created: Category = {
			id: crypto.randomUUID(),
			parentId,
			parentName: this.resolveParentName(parentId),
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

	async update(id: string, input: CategoryFormInput): Promise<Result<Category>> {
		await sleep(MOCK_DELAY_MS);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Kategori tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const duplicate = this.items.some(
			(item) => item.id !== id && item.code.toUpperCase() === input.code
		);
		if (duplicate) {
			return err(
				new AppError(`Kode kategori "${input.code}" sudah digunakan.`, 'DUPLICATE_CODE', 409)
			);
		}

		const parentId = input.parentId || null;
		if (this.isCircularParent(id, parentId)) {
			return err(
				new AppError(
					'Induk kategori tidak valid karena menyebabkan referensi melingkar.',
					'CIRCULAR_PARENT',
					400
				)
			);
		}

		const updated: Category = {
			...this.items[index],
			parentId,
			parentName: this.resolveParentName(parentId),
			code: input.code,
			name: input.name,
			description: input.description || null,
			updatedAt: new Date()
		};

		this.items = this.items.map((item) => (item.id === id ? updated : item));
		return ok(updated);
	}

	async updateStatus(id: string, status: CategoryStatus): Promise<Result<Category>> {
		await sleep(150);

		const index = this.items.findIndex((item) => item.id === id);
		if (index === -1) {
			return err(new AppError('Kategori tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const updated: Category = {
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
			return err(new AppError('Kategori tidak ditemukan.', 'NOT_FOUND', 404));
		}

		const hasChildren = this.items.some((item) => item.parentId === id);
		if (hasChildren) {
			return err(
				new AppError(
					`Kategori "${target.name}" tidak dapat dihapus karena masih memiliki sub-kategori aktif.`,
					'CATEGORY_HAS_CHILDREN',
					409
				)
			);
		}

		this.items = this.items.filter((item) => item.id !== id);
		return ok(undefined);
	}
}
