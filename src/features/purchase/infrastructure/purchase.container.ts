import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { PurchaseUseCases } from '../application/purchase.usecases';
import type { PurchaseRepository } from '../domain/purchase.repository';
import { HttpPurchaseRepository } from './purchase.repository.impl';
import { MockPurchaseRepository } from './purchase.repository.mock';

const repository: PurchaseRepository = MOCK_FLAGS.purchase
	? new MockPurchaseRepository()
	: new HttpPurchaseRepository();

export const purchaseUseCases = new PurchaseUseCases(repository);
