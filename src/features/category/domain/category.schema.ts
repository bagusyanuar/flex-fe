import { z } from 'zod';
import type { CategoryFormInput } from './category.entity';

export const categoryFormSchema = z.object({
	parentId: z.string(),
	code: z
		.string()
		.trim()
		.min(1, 'Kode kategori wajib diisi')
		.max(20, 'Kode kategori maksimal 20 karakter'),
	name: z
		.string()
		.trim()
		.min(1, 'Nama kategori wajib diisi')
		.max(100, 'Nama kategori maksimal 100 karakter'),
	description: z.string().max(255, 'Deskripsi maksimal 255 karakter')
}) satisfies z.ZodType<CategoryFormInput>;
