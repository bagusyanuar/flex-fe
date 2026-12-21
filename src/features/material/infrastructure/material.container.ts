import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { MaterialUseCases } from '../application/material.usecases';
import type { MaterialRepository } from '../domain/material.repository';
import { httpMaterialRepository } from './material.repository.impl';
import { mockMaterialRepository } from './material.repository.mock';

export const materialRepository: MaterialRepository = MOCK_FLAGS.material
	? mockMaterialRepository
	: httpMaterialRepository;

export const materialUseCases = new MaterialUseCases(materialRepository);
