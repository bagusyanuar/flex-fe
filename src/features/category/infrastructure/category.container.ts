import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { CategoryUseCases } from '../application/category.usecases';
import type { CategoryRepository } from '../domain/category.repository';
import { HttpCategoryRepository } from './category.repository.impl';
import { MockCategoryRepository } from './category.repository.mock';

const repository: CategoryRepository = MOCK_FLAGS.category
	? new MockCategoryRepository()
	: new HttpCategoryRepository();

export const categoryUseCases = new CategoryUseCases(repository);
