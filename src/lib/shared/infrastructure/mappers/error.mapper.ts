import { AxiosError } from 'axios';
import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type { ApiErrorDto } from '$lib/shared/infrastructure/api/api-error';

export function mapErrorToAppError(error: unknown): AppError {
	if (error instanceof AppError) {
		return error;
	}

	if (error instanceof AxiosError) {
		const statusCode = error.response?.status;
		const data = error.response?.data as ApiErrorDto | undefined;
		const message =
			data?.error?.message || error.message || 'Terjadi kesalahan jaringan yang tidak terduga';
		const code = data?.error?.code || error.code || 'NETWORK_ERROR';
		const details = data?.error?.details;

		return new AppError(message, code, statusCode, details);
	}

	if (error instanceof Error) {
		return new AppError(error.message, 'INTERNAL_ERROR');
	}

	return new AppError('Terjadi kesalahan yang tidak diketahui', 'UNKNOWN_ERROR');
}

export async function safeApiCall<T>(fn: () => Promise<T>): Promise<Result<T>> {
	try {
		const data = await fn();
		return ok(data);
	} catch (error: unknown) {
		return err(mapErrorToAppError(error));
	}
}
