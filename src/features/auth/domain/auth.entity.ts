export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface AuthUser {
	id: string;
	name: string;
	username: string;
	email: string | null;
	status: UserStatus;
	lastLoginAt: Date | null;
}

export interface AuthSession {
	accessToken: string;
	user: AuthUser;
}

export interface LoginCredentials {
	username: string;
	password: string;
}

export interface ChangePasswordInput {
	currentPassword: string;
	newPassword: string;
	confirmPassword: string;
}
