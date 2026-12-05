import { describe, expect, it } from 'vitest';

import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';

import { cashClosingColumns } from '../columns';
import { formatCashAmount } from '../utils';

const differenceColumn = cashClosingColumns.find((column) => column.field === 'difference');

function getDifference(row: {
	collectedCashAmount: number;
	expensesAmount?: number;
	declaredCashAmount: number;
	receivedCashAmount: number | null;
}) {
	const fullRow = {
		id: 'closing-1',
		submittedAt: '2026-12-02T00:10:00.000Z',
		status: ECashClosingStatus.SUBMITTED,
		fumigatorName: 'Luis',
		companyBranchName: 'Centro',
		collectedOrdersCount: 4,
		cancelledOrdersCount: 0,
		nonCashAmount: 0,
		expensesAmount: 0,
		...row
	};
	// En la v6 del DataGrid `valueGetter` recibe los params con la fila.
	return (differenceColumn?.valueGetter as (params: { row: typeof fullRow }) => number)({ row: fullRow });
}

describe('cash closing difference column', () => {
	it('compares what the fumigator declared while the closing is waiting for the office', () => {
		expect(getDifference({ collectedCashAmount: 2050, declaredCashAmount: 2000, receivedCashAmount: null })).toBe(-50);
	});

	it('compares against the cash left after travel expenses', () => {
		expect(
			getDifference({ collectedCashAmount: 2050, expensesAmount: 550, declaredCashAmount: 1450, receivedCashAmount: null })
		).toBe(-50);
	});

	it('compares what the office received once it is confirmed', () => {
		expect(getDifference({ collectedCashAmount: 2050, declaredCashAmount: 2000, receivedCashAmount: 2050 })).toBe(0);
	});
});

describe('formatCashAmount', () => {
	it('puts the minus sign before the currency symbol', () => {
		expect(formatCashAmount(1200)).toBe('$ 1,200.00');
		expect(formatCashAmount(-50)).toBe('−$ 50.00');
	});
});
