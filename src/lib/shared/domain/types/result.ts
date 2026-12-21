export class AppError extends Error {
	readonly code: string;
	readonly statusCode?: number;
	readonly details?: Record<string, unknown>;

	constructor(
		message: string,
		code = 'INTERNAL_ERROR',
		statusCode?: number,
		details?: Record<string, unknown>
	) {
		super(message);
		this.name = 'AppError';
		this.code = code;
		this.statusCode = statusCode;
		this.details = details;
	}
}

export type Result<T, E = AppError> = { ok: true; data: T } | { ok: false; error: E };

export function ok<T>(data: T): Result<T, never> {
	return { ok: true, data };
}

export function err<E = AppError>(error: E): Result<never, E> {
	return { ok: false, error };
}
