import { z } from 'zod';
import type { ChangePasswordInput, LoginCredentials } from './auth.entity';

export const loginSchema = z.object({
	username: z
		.string()
		.trim()
		.min(3, 'Username minimal 3 karakter')
		.max(50, 'Username maksimal 50 karakter'),
	password: z.string().min(1, 'Password wajib diisi')
}) satisfies z.ZodType<LoginCredentials>;

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
		newPassword: z.string().min(6, 'Password baru minimal 6 karakter'),
		confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi')
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: 'Konfirmasi password tidak cocok',
		path: ['confirmPassword']
	}) satisfies z.ZodType<ChangePasswordInput>;
