import type { AuthSession, AuthUser } from '../domain/auth.entity';
import type { AuthUserDto, LoginResponseDto } from './auth.dto';

export function mapAuthUserDtoToEntity(dto: AuthUserDto): AuthUser {
	return {
		id: dto.id,
		name: dto.name,
		username: dto.username,
		email: dto.email ?? null,
		status: dto.status,
		lastLoginAt: dto.last_login_at ? new Date(dto.last_login_at) : null
	};
}

export function mapLoginResponseDtoToSession(dto: LoginResponseDto): AuthSession {
	return {
		accessToken: dto.access_token,
		user: mapAuthUserDtoToEntity(dto.user)
	};
}
