import { describe, it, expect } from 'vitest';
import { createOrderSchema } from '../schema';

describe('createOrderSchema fumigatorId', () => {
	it('requires a fumigator to create the order', async () => {
		await expect(createOrderSchema.validateAt('fumigatorId', { fumigatorId: '' })).rejects.toThrow(
			'Elige al fumigador que hará la orden'
		);
	});

	it('accepts a selected fumigator', async () => {
		await expect(createOrderSchema.validateAt('fumigatorId', { fumigatorId: 'fumigator-1' })).resolves.toBe(
			'fumigator-1'
		);
	});
});
