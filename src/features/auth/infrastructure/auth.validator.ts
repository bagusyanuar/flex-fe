import { z } from 'zod';
import { dateStringSchema } from '$lib/shared/infrastructure/api/api-schema';
import type { AuthUserDto, LoginResponseDto, RefreshResponseDto } from './auth.dto';

export const authUserDtoSchema = z.object({
	id: z.string(),
	name: z.string(),
	username: z.string(),
	email: z.string().nullable().optional(),
	status: z.enum(['ACTIVE', 'INACTIVE']),
	last_login_at: dateStringSchema.nullable().optional()
}) satisfies z.ZodType<AuthUserDto>;

export const loginResponseDtoSchema = z.object({
	access_token: z.string(),
	user: authUserDtoSchema
}) satisfies z.ZodType<LoginResponseDto>;

export const refreshResponseDtoSchema = z.object({
	access_token: z.string()
}) satisfies z.ZodType<RefreshResponseDto>;
