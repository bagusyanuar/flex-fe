import { AppError, err, ok, type Result } from '$lib/shared/domain/types/result';
import type {
	AuthSession,
	AuthUser,
	ChangePasswordInput,
	LoginCredentials
} from '../domain/auth.entity';
import type { AuthRepository } from '../domain/auth.repository';

const MOCK_COOKIE_KEY = 'flex_fe_mock_refresh_session';
const MOCK_DELAY_MS = 250;

const MOCK_ADMIN_USER: AuthUser = {
	id: '00000000-0000-4000-8000-000000000001',
	name: 'Admin Gudang',
	username: 'admin',
	email: 'admin@flexprinting.id',
	status: 'ACTIVE',
	lastLoginAt: new Date()
};

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function setMockSessionFlag(active: boolean): void {
	if (typeof sessionStorage === 'undefined') return;
	if (active) {
		sessionStorage.setItem(MOCK_COOKIE_KEY, '1');
	} else {
		sessionStorage.removeItem(MOCK_COOKIE_KEY);
	}
}

function hasMockSessionFlag(): boolean {
	if (typeof sessionStorage === 'undefined') return false;
	return sessionStorage.getItem(MOCK_COOKIE_KEY) === '1';
}

export class MockAuthRepository implements AuthRepository {
	private currentPassword = 'admin123';

	async login(credentials: LoginCredentials): Promise<Result<AuthSession>> {
		await sleep(MOCK_DELAY_MS);

		if (credentials.username === 'ratelimit') {
			return err(
				new AppError(
					'Terlalu banyak percobaan login. Silakan coba beberapa saat lagi.',
					'RATE_LIMIT_EXCEEDED',
					429
				)
			);
		}

		if (credentials.username === 'inactive') {
			return err(
				new AppError(
					'Akun Anda sedang dinonaktifkan. Hubungi Administrator.',
					'ACCOUNT_INACTIVE',
					403
				)
			);
		}

		if (credentials.username !== 'admin' || credentials.password !== this.currentPassword) {
			return err(new AppError('Username atau password salah.', 'INVALID_CREDENTIALS', 401));
		}

		setMockSessionFlag(true);
		return ok({
			accessToken: 'mock-access-token-admin',
			user: {
				...MOCK_ADMIN_USER,
				lastLoginAt: new Date()
			}
		});
	}

	async refresh(): Promise<Result<string>> {
		await sleep(100);
		if (!hasMockSessionFlag()) {
			return err(new AppError('Sesi telah berakhir', 'UNAUTHORIZED', 401));
		}
		return ok('mock-access-token-refreshed');
	}

	async logout(): Promise<Result<void>> {
		await sleep(100);
		setMockSessionFlag(false);
		return ok(undefined);
	}

	async me(): Promise<Result<AuthUser>> {
		await sleep(100);
		if (!hasMockSessionFlag()) {
			return err(new AppError('Sesi tidak valid', 'UNAUTHORIZED', 401));
		}
		return ok({ ...MOCK_ADMIN_USER });
	}

	async changePassword(input: ChangePasswordInput): Promise<Result<void>> {
		await sleep(MOCK_DELAY_MS);
		if (input.currentPassword !== this.currentPassword) {
			return err(new AppError('Password saat ini tidak sesuai.', 'INVALID_PASSWORD', 400));
		}
		this.currentPassword = input.newPassword;
		setMockSessionFlag(false);
		return ok(undefined);
	}
}
