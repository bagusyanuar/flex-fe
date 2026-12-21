import { z } from 'zod';
import type { UomFormInput } from './uom.entity';

export const uomFormSchema = z.object({
	code: z
		.string()
		.trim()
		.min(1, 'Kode satuan wajib diisi')
		.max(20, 'Kode satuan maksimal 20 karakter'),
	name: z
		.string()
		.trim()
		.min(1, 'Nama satuan wajib diisi')
		.max(100, 'Nama satuan maksimal 100 karakter'),
	description: z.string().max(255, 'Deskripsi maksimal 255 karakter'),
	allowDecimal: z.boolean()
}) satisfies z.ZodType<UomFormInput>;
