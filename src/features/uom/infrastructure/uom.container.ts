import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { UomUseCases } from '../application/uom.usecases';
import type { UomRepository } from '../domain/uom.repository';
import { HttpUomRepository } from './uom.repository.impl';
import { MockUomRepository } from './uom.repository.mock';

const repository: UomRepository = MOCK_FLAGS.uom
	? new MockUomRepository()
	: new HttpUomRepository();

export const uomUseCases = new UomUseCases(repository);
