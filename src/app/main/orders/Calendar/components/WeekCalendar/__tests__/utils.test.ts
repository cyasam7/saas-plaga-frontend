import { describe, expect, it } from 'vitest';

import { EStatusOrder } from 'src/app/requests/orders/types';
import { IOrdersCalendarResponse } from 'src/app/requests/orders/useQueryOrdersCalendar';

import { layoutDayOrders } from '../utils';

function buildOrder(id: string, localTime: string): IOrdersCalendarResponse['orders'][number] {
	return {
		id,
		date: new Date(`2025-03-10T${localTime}:00`).toISOString(),
		folio: id,
		clientName: 'Cliente',
		clientAddress: 'Calle 1',
		status: EStatusOrder.ASSIGNED,
		companyBranchName: 'Sucursal Centro'
	};
}

describe('layoutDayOrders', () => {
	it('places each order at its minutes from midnight, sorted by time', () => {
		const positionedOrders = layoutDayOrders([buildOrder('late', '15:30'), buildOrder('early', '09:15')]);

		expect(positionedOrders.map(({ order, startMinutes }) => [order.id, startMinutes])).toEqual([
			['early', 9 * 60 + 15],
			['late', 15 * 60 + 30]
		]);
		expect(positionedOrders.every(({ lane, laneCount }) => lane === 0 && laneCount === 1)).toBe(true);
	});

	it('puts orders less than an hour apart side by side', () => {
		const positionedOrders = layoutDayOrders([
			buildOrder('first', '10:00'),
			buildOrder('second', '10:30'),
			buildOrder('third', '11:00'),
			buildOrder('alone', '13:00')
		]);

		expect(positionedOrders.map(({ order, lane, laneCount }) => [order.id, lane, laneCount])).toEqual([
			['first', 0, 2],
			['second', 1, 2],
			// A las 11:00 la primera ya terminó, así que reutiliza su columna.
			['third', 0, 2],
			['alone', 0, 1]
		]);
	});
});
