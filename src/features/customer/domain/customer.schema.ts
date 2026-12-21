import { z } from 'zod';
import type { CustomerFormInput } from './customer.entity';

export const customerFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Nama customer wajib diisi')
		.max(150, 'Nama customer maksimal 150 karakter'),
	phone: z.string().max(30, 'Nomor telepon maksimal 30 karakter'),
	address: z.string().max(255, 'Alamat maksimal 255 karakter')
}) satisfies z.ZodType<CustomerFormInput>;
