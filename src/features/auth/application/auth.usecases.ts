import type { Result } from '$lib/shared/domain/types/result';
import type {
	AuthSession,
	AuthUser,
	ChangePasswordInput,
	LoginCredentials
} from '../domain/auth.entity';
import type { AuthRepository } from '../domain/auth.repository';

export class AuthUseCases {
	constructor(private readonly repository: AuthRepository) {}

	login(credentials: LoginCredentials): Promise<Result<AuthSession>> {
		return this.repository.login({
			username: credentials.username.trim().toLowerCase(),
			password: credentials.password
		});
	}

	refresh(): Promise<Result<string>> {
		return this.repository.refresh();
	}

	logout(): Promise<Result<void>> {
		return this.repository.logout();
	}

	me(): Promise<Result<AuthUser>> {
		return this.repository.me();
	}

	changePassword(input: ChangePasswordInput): Promise<Result<void>> {
		return this.repository.changePassword(input);
	}
}
