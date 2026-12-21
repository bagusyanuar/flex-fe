import { z } from 'zod';
import type { UomFormInput } from './uom.entity';

export const uomFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Nama satuan wajib diisi')
		.max(100, 'Nama satuan maksimal 100 karakter'),
	description: z.string().max(255, 'Deskripsi maksimal 255 karakter')
}) satisfies z.ZodType<UomFormInput>;
