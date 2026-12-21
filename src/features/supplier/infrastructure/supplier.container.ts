import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { SupplierUseCases } from '../application/supplier.usecases';
import type { SupplierRepository } from '../domain/supplier.repository';
import { HttpSupplierRepository } from './supplier.repository.impl';
import { MockSupplierRepository } from './supplier.repository.mock';

const repository: SupplierRepository = MOCK_FLAGS.supplier
	? new MockSupplierRepository()
	: new HttpSupplierRepository();

export const supplierUseCases = new SupplierUseCases(repository);
