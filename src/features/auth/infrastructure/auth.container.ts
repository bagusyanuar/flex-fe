import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { AuthUseCases } from '../application/auth.usecases';
import type { AuthRepository } from '../domain/auth.repository';
import { HttpAuthRepository } from './auth.repository.impl';
import { MockAuthRepository } from './auth.repository.mock';

const repository: AuthRepository = MOCK_FLAGS.auth
	? new MockAuthRepository()
	: new HttpAuthRepository();

export const authUseCases = new AuthUseCases(repository);
