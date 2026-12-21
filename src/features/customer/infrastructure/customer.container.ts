import { MOCK_FLAGS } from '$lib/shared/infrastructure/di/mock-config';
import { CustomerUseCases } from '../application/customer.usecases';
import type { CustomerRepository } from '../domain/customer.repository';
import { HttpCustomerRepository } from './customer.repository.impl';
import { MockCustomerRepository } from './customer.repository.mock';

const repository: CustomerRepository = MOCK_FLAGS.customer
	? new MockCustomerRepository()
	: new HttpCustomerRepository();

export const customerUseCases = new CustomerUseCases(repository);
