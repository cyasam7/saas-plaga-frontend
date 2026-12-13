import { describe, expect, it } from 'vitest';

import { formatCashAmount, formatCashDifference } from '../utils';

describe('formatCashAmount', () => {
	it('puts the minus sign before the currency symbol', () => {
		expect(formatCashAmount(1200)).toBe('$ 1,200.00');
		expect(formatCashAmount(-50)).toBe('−$ 50.00');
	});
});

describe('formatCashDifference', () => {
	it('says whether cash is missing or left over instead of showing a sign', () => {
		expect(formatCashDifference(-50)).toBe('Faltan $ 50.00');
		expect(formatCashDifference(20)).toBe('Sobran $ 20.00');
		expect(formatCashDifference(0)).toBe('Sin diferencia');
	});
});
