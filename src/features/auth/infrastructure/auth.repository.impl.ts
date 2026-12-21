import { z } from 'zod';
import type { Result } from '$lib/shared/domain/types/result';
import { parseApiResponse } from '$lib/shared/infrastructure/api/api-schema';
import { axiosClient } from '$lib/shared/infrastructure/api/http-client';
import { safeApiCall } from '$lib/shared/infrastructure/mappers/error.mapper';
import type {
	AuthSession,
	AuthUser,
	ChangePasswordInput,
	LoginCredentials
} from '../domain/auth.entity';
import type { AuthRepository } from '../domain/auth.repository';
import type { ChangePasswordRequestDto, LoginRequestDto } from './auth.dto';
import { mapAuthUserDtoToEntity, mapLoginResponseDtoToSession } from './auth.mapper';
import {
	authUserDtoSchema,
	loginResponseDtoSchema,
	refreshResponseDtoSchema
} from './auth.validator';

export class HttpAuthRepository implements AuthRepository {
	login(credentials: LoginCredentials): Promise<Result<AuthSession>> {
		return safeApiCall(async () => {
			const payload: LoginRequestDto = {
				username: credentials.username,
				password: credentials.password
			};
			const response = await axiosClient.post('/auth/login', payload, {
				withCredentials: true
			});
			const dto = parseApiResponse(loginResponseDtoSchema, response.data);
			return mapLoginResponseDtoToSession(dto);
		});
	}

	refresh(): Promise<Result<string>> {
		return safeApiCall(async () => {
			const response = await axiosClient.post('/auth/refresh', undefined, {
				withCredentials: true
			});
			const dto = parseApiResponse(refreshResponseDtoSchema, response.data);
			return dto.access_token;
		});
	}

	logout(): Promise<Result<void>> {
		return safeApiCall(async () => {
			await axiosClient.post('/auth/logout', undefined, {
				withCredentials: true
			});
		});
	}

	me(): Promise<Result<AuthUser>> {
		return safeApiCall(async () => {
			const response = await axiosClient.get('/auth/me');
			const dto = parseApiResponse(authUserDtoSchema, response.data);
			return mapAuthUserDtoToEntity(dto);
		});
	}

	changePassword(input: ChangePasswordInput): Promise<Result<void>> {
		return safeApiCall(async () => {
			const payload: ChangePasswordRequestDto = {
				current_password: input.currentPassword,
				new_password: input.newPassword
			};
			const response = await axiosClient.patch('/auth/change-password', payload);
			parseApiResponse(z.unknown(), response.data);
		});
	}
}
