import dayjs from 'dayjs';

import { IOrdersCalendarResponse } from 'src/app/requests/orders/useQueryOrdersCalendar';

type CalendarOrder = IOrdersCalendarResponse['orders'][number];

/** Las órdenes no tienen duración: en la cuadrícula cada una ocupa una hora. */
export const ORDER_SLOT_MINUTES = 60;

interface IPositionedOrder {
	order: CalendarOrder;
	/** Minutos desde la medianoche de la hora de la orden. */
	startMinutes: number;
	/** Columna dentro de su grupo de órdenes que se enciman (0 = la primera). */
	lane: number;
	/** Columnas del grupo: el ancho de la tarjeta es `1 / laneCount` del día. */
	laneCount: number;
}

/**
 * Acomoda las órdenes de un día en columnas para que las que se enciman en el tiempo
 * (menos de `ORDER_SLOT_MINUTES` entre ellas) queden lado a lado en vez de una encima de otra.
 */
export function layoutDayOrders(dayOrders: CalendarOrder[]): IPositionedOrder[] {
	const sortedOrders = dayOrders
		.map((order) => {
			const orderDate = dayjs(order.date);
			return { order, startMinutes: orderDate.hour() * 60 + orderDate.minute() };
		})
		.sort((first, second) => first.startMinutes - second.startMinutes);

	const positionedOrders: IPositionedOrder[] = [];
	let overlappingGroup: IPositionedOrder[] = [];
	let laneEndMinutes: number[] = [];
	let groupEndMinutes = -Infinity;

	const closeOverlappingGroup = () => {
		overlappingGroup.forEach((positionedOrder) => {
			positionedOrder.laneCount = laneEndMinutes.length;
		});
		positionedOrders.push(...overlappingGroup);
		overlappingGroup = [];
		laneEndMinutes = [];
	};

	sortedOrders.forEach(({ order, startMinutes }) => {
		if (startMinutes >= groupEndMinutes) closeOverlappingGroup();

		const endMinutes = startMinutes + ORDER_SLOT_MINUTES;
		const freeLane = laneEndMinutes.findIndex((laneEnd) => laneEnd <= startMinutes);
		const lane = freeLane === -1 ? laneEndMinutes.length : freeLane;
		laneEndMinutes[lane] = endMinutes;
		groupEndMinutes = overlappingGroup.length ? Math.max(groupEndMinutes, endMinutes) : endMinutes;
		overlappingGroup.push({ order, startMinutes, lane, laneCount: 1 });
	});
	closeOverlappingGroup();

	return positionedOrders;
}
