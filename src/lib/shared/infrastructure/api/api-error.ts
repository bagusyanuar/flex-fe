export interface ApiErrorDetail {
	code?: string;
	message?: string;
	details?: Record<string, unknown>;
}

export interface ApiErrorDto {
	success?: boolean;
	data?: unknown;
	error?: ApiErrorDetail | null;
}
