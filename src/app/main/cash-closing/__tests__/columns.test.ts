import { describe, expect, it } from 'vitest';

import { formatCashAmount } from '../utils';

describe('formatCashAmount', () => {
	it('puts the minus sign before the currency symbol', () => {
		expect(formatCashAmount(1200)).toBe('$ 1,200.00');
		expect(formatCashAmount(-50)).toBe('−$ 50.00');
	});
});
