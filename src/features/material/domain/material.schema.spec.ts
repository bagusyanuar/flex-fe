import { describe, expect, it } from 'vitest';
import { zod4 } from 'sveltekit-superforms/adapters';
import {
	materialVariantFormSchema,
	productFormSchema,
	productUpdateSchema
} from './material.schema';

describe('material.schema zod4 adapters', () => {
	it('builds zod4 adapters without throwing', () => {
		const a1 = zod4(materialVariantFormSchema);
		const a2 = zod4(productFormSchema);
		const a3 = zod4(productUpdateSchema);
		expect(a1.defaults).toBeDefined();
		expect(a2.defaults).toBeDefined();
		expect(a3.defaults).toBeDefined();
	});
});
