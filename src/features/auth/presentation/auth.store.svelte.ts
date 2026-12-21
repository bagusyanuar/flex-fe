import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { configureAuthInterceptors } from '$lib/shared/infrastructure/api/http-client';
import type { AuthSession, AuthUser } from '../domain/auth.entity';
import { authUseCases } from '../infrastructure/auth.container';

class AuthStore {
	user = $state<AuthUser | null>(null);
	accessToken = $state<string | null>(null);

	private restorePromise: Promise<boolean> | null = null;
	private interceptorsInitialized = false;

	get isAuthenticated(): boolean {
		return this.accessToken !== null && this.user !== null;
	}

	get initials(): string {
		if (!this.user?.name) return 'U';
		const parts = this.user.name.trim().split(/\s+/);
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
	}

	setSession(session: AuthSession): void {
		this.accessToken = session.accessToken;
		this.user = session.user;
	}

	setAccessToken(token: string): void {
		this.accessToken = token;
	}

	setUser(user: AuthUser): void {
		this.user = user;
	}

	clear(): void {
		this.accessToken = null;
		this.user = null;
	}

	async restoreSession(): Promise<boolean> {
		if (this.isAuthenticated) {
			return true;
		}

		if (!this.restorePromise) {
			this.restorePromise = this.performRestore().finally(() => {
				this.restorePromise = null;
			});
		}

		return this.restorePromise;
	}

	private async performRestore(): Promise<boolean> {
		const refreshResult = await authUseCases.refresh();
		if (!refreshResult.ok) {
			this.clear();
			return false;
		}

		this.accessToken = refreshResult.data;

		const meResult = await authUseCases.me();
		if (!meResult.ok) {
			this.clear();
			return false;
		}

		this.user = meResult.data;
		return true;
	}

	async logout(): Promise<void> {
		await authUseCases.logout();
		this.clear();
	}

	initInterceptors(): void {
		if (this.interceptorsInitialized) return;
		this.interceptorsInitialized = true;

		configureAuthInterceptors({
			getAccessToken: () => this.accessToken,
			refreshAccessToken: async () => {
				const result = await authUseCases.refresh();
				if (!result.ok) {
					return null;
				}
				this.accessToken = result.data;
				return result.data;
			},
			onUnauthorized: () => {
				this.clear();
				void goto(resolve('/(auth)/login'));
			}
		});
	}
}

export const authStore = new AuthStore();
