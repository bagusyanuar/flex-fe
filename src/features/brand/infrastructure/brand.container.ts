import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { BrandUseCases } from '../application/brand.usecases';
import type { BrandRepository } from '../domain/brand.repository';
import { HttpBrandRepository } from './brand.repository.impl';
import { MockBrandRepository } from './brand.repository.mock';

const repository: BrandRepository = MOCK_FLAGS.brand
	? new MockBrandRepository()
	: new HttpBrandRepository();

export const brandUseCases = new BrandUseCases(repository);
