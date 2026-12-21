import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export interface AuthInterceptorHandlers {
	getAccessToken: () => string | null;
	refreshAccessToken: () => Promise<string | null>;
	onUnauthorized: () => void;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
	_retry?: boolean;
}

const AUTH_SKIP_REFRESH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

let handlers: AuthInterceptorHandlers | null = null;
let activeRefreshPromise: Promise<string | null> | null = null;

export const axiosClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
	withCredentials: true,
	headers: {
		'Content-Type': 'application/json'
	}
});

export function configureAuthInterceptors(config: AuthInterceptorHandlers): void {
	handlers = config;
}

function shouldSkipRefresh(url: string | undefined): boolean {
	if (!url) return false;
	return AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

async function runSingleFlightRefresh(): Promise<string | null> {
	if (!handlers) return null;
	if (!activeRefreshPromise) {
		activeRefreshPromise = handlers.refreshAccessToken().finally(() => {
			activeRefreshPromise = null;
		});
	}
	return activeRefreshPromise;
}

axiosClient.interceptors.request.use((config) => {
	const token = handlers?.getAccessToken();
	if (token && !config.headers.Authorization) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

axiosClient.interceptors.response.use(
	(response) => response,
	async (error: AxiosError) => {
		const originalRequest = error.config as RetryableRequestConfig | undefined;

		if (
			error.response?.status === 401 &&
			originalRequest &&
			!originalRequest._retry &&
			!shouldSkipRefresh(originalRequest.url) &&
			handlers
		) {
			originalRequest._retry = true;
			const newToken = await runSingleFlightRefresh();

			if (newToken) {
				originalRequest.headers.Authorization = `Bearer ${newToken}`;
				return axiosClient(originalRequest);
			}

			handlers.onUnauthorized();
		}

		return Promise.reject(error);
	}
);
