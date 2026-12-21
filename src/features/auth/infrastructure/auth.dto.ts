export interface AuthUserDto {
	id: string;
	name: string;
	username: string;
	email?: string | null;
	status: 'ACTIVE' | 'INACTIVE';
	last_login_at?: string | null;
}

export interface LoginResponseDto {
	access_token: string;
	user: AuthUserDto;
}

export interface RefreshResponseDto {
	access_token: string;
}

export interface LoginRequestDto {
	username: string;
	password: string;
}

export interface ChangePasswordRequestDto {
	current_password: string;
	new_password: string;
}
