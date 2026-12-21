import type { Result } from '$lib/shared/domain/types/result';
import type { AuthSession, AuthUser, ChangePasswordInput, LoginCredentials } from './auth.entity';

export interface AuthRepository {
	login(credentials: LoginCredentials): Promise<Result<AuthSession>>;
	refresh(): Promise<Result<string>>;
	logout(): Promise<Result<void>>;
	me(): Promise<Result<AuthUser>>;
	changePassword(input: ChangePasswordInput): Promise<Result<void>>;
}
