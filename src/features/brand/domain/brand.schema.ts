import { z } from 'zod';
import type { BrandFormInput } from './brand.entity';

export const brandFormSchema = z.object({
	code: z
		.string()
		.trim()
		.min(1, 'Kode merek wajib diisi')
		.max(20, 'Kode merek maksimal 20 karakter'),
	name: z
		.string()
		.trim()
		.min(1, 'Nama merek wajib diisi')
		.max(100, 'Nama merek maksimal 100 karakter'),
	description: z.string().max(255, 'Deskripsi maksimal 255 karakter')
}) satisfies z.ZodType<BrandFormInput>;
