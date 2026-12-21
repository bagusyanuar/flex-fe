import { z } from 'zod';
import type { SupplierFormInput } from './supplier.entity';

export const supplierFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Nama supplier wajib diisi')
		.max(150, 'Nama supplier maksimal 150 karakter'),
	phone: z.string().max(30, 'Nomor telepon maksimal 30 karakter'),
	address: z.string().max(255, 'Alamat maksimal 255 karakter')
}) satisfies z.ZodType<SupplierFormInput>;
