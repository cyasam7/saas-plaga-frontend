import { useEffect, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import dayjs, { Dayjs } from 'dayjs';

import { IOrdersCalendarResponse } from 'src/app/requests/orders/useQueryOrdersCalendar';
import { statusLabel, statusTone, statusToneColors } from '../../../utils';
import { ORDER_SLOT_MINUTES, layoutDayOrders } from './utils';

const DAYS_IN_WEEK = 7;
const HOUR_HEIGHT_PX = 72;
const TIME_AXIS_WIDTH_PX = 64;
/** Horario que siempre se muestra; se amplía si hay órdenes antes o después. */
const DEFAULT_FIRST_HOUR = 7;
const DEFAULT_LAST_HOUR = 20;
const NOW_LINE_REFRESH_MS = 60_000;

interface WeekCalendarProps {
	weekStart: Dayjs;
	orders: IOrdersCalendarResponse['orders'];
	onOrderClick: (orderId: string) => void;
	/** Solo los administradores ven la sucursal de cada orden. */
	showCompanyBranch: boolean;
}

/** Cuadrícula semanal (lunes a domingo) con un eje de horas; cada orden se coloca a su hora. */
function WeekCalendar({ weekStart, orders, onOrderClick, showCompanyBranch }: WeekCalendarProps) {
	// Se refresca cada minuto para que la línea de la hora actual avance.
	const [now, setNow] = useState(() => dayjs());
	useEffect(() => {
		const refreshNowInterval = setInterval(() => setNow(dayjs()), NOW_LINE_REFRESH_MS);
		return () => clearInterval(refreshNowInterval);
	}, []);
	const weekDays = Array.from({ length: DAYS_IN_WEEK }, (_, dayOffset) => weekStart.add(dayOffset, 'day'));

	const orderHours = orders.map((order) => dayjs(order.date).hour());
	const firstHour = Math.min(DEFAULT_FIRST_HOUR, ...orderHours);
	// La última orden ocupa una hora completa, así que la cuadrícula llega hasta la hora siguiente.
	const lastHour = Math.min(24, Math.max(DEFAULT_LAST_HOUR, ...orderHours.map((orderHour) => orderHour + 1)));
	const visibleHours = Array.from({ length: lastHour - firstHour }, (_, hourOffset) => firstHour + hourOffset);
	const gridHeightPx = visibleHours.length * HOUR_HEIGHT_PX;
	const nowMinutesInGrid = now.hour() * 60 + now.minute() - firstHour * 60;
	const isNowInGrid = nowMinutesInGrid >= 0 && nowMinutesInGrid <= visibleHours.length * 60;

	return (
		<Box sx={{ overflow: 'auto', flex: 1, minHeight: 0 }}>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: `${TIME_AXIS_WIDTH_PX}px repeat(${DAYS_IN_WEEK}, minmax(140px, 1fr))`,
					columnGap: 1
				}}
			>
				{/* Encabezado fijo: esquina vacía sobre el eje de horas + un encabezado por día. */}
				<Box sx={{ position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.paper' }} />
				{weekDays.map((weekDay) => {
					const isToday = weekDay.isSame(now, 'day');
					const dayOrdersCount = orders.filter((order) => dayjs(order.date).isSame(weekDay, 'day')).length;

					return (
						<Box
							key={weekDay.format('YYYY-MM-DD')}
							sx={{ position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.paper', px: 1, pb: 1 }}
						>
							<Typography
								variant="caption"
								color={isToday ? 'primary.main' : 'text.secondary'}
								fontWeight={isToday ? 700 : 400}
								sx={{ textTransform: 'capitalize' }}
							>
								{isToday ? `Hoy · ${weekDay.format('dddd')}` : weekDay.format('dddd')}
							</Typography>
							<Typography
								variant="subtitle1"
								fontWeight={700}
								color={isToday ? 'primary.main' : 'text.primary'}
							>
								<Box
									component="span"
									sx={
										isToday
											? {
													display: 'inline-block',
													px: 1,
													borderRadius: 1,
													bgcolor: 'primary.main',
													color: 'primary.contrastText'
												}
											: undefined
									}
								>
									{weekDay.format('D MMM')}
								</Box>
								<Typography
									component="span"
									variant="caption"
									color="text.secondary"
									sx={{ ml: 1 }}
								>
									{dayOrdersCount} {dayOrdersCount === 1 ? 'orden' : 'órdenes'}
								</Typography>
							</Typography>
						</Box>
					);
				})}

				{/* Eje vertical de horas. */}
				<Box sx={{ position: 'relative', height: gridHeightPx, borderRight: 1, borderColor: 'divider' }}>
					{visibleHours.map((hour, hourIndex) => (
						<Typography
							key={hour}
							variant="caption"
							color="text.secondary"
							sx={{ position: 'absolute', top: hourIndex * HOUR_HEIGHT_PX, right: 8, transform: 'translateY(-50%)' }}
						>
							{hourIndex === 0 ? '' : dayjs().hour(hour).minute(0).format('h A')}
						</Typography>
					))}
				</Box>

				{weekDays.map((weekDay) => {
					const isToday = weekDay.isSame(now, 'day');
					const dayOrders = orders.filter((order) => dayjs(order.date).isSame(weekDay, 'day'));

					return (
						<Box
							key={weekDay.format('YYYY-MM-DD')}
							sx={{
								position: 'relative',
								height: gridHeightPx,
								borderRadius: 1,
								bgcolor: (theme) => (isToday ? alpha(theme.palette.primary.main, 0.08) : 'action.hover'),
								// `outline` no cambia el tamaño de la columna, así que las horas siguen alineadas.
								outline: (theme) => (isToday ? `2px solid ${theme.palette.primary.main}` : 'none'),
								outlineOffset: -2,
								// Una línea por hora, alineada con las etiquetas del eje.
								backgroundImage: (theme) =>
									`repeating-linear-gradient(to bottom, ${theme.palette.divider} 0 1px, transparent 1px ${HOUR_HEIGHT_PX}px)`
							}}
						>
							{isToday && isNowInGrid && (
								<Box
									aria-label={`Hora actual: ${now.format('h:mm A')}`}
									sx={{
										position: 'absolute',
										top: (nowMinutesInGrid / 60) * HOUR_HEIGHT_PX,
										left: 0,
										right: 0,
										zIndex: 1,
										borderTop: 2,
										borderColor: 'error.main',
										pointerEvents: 'none',
										'&::before': {
											content: '""',
											position: 'absolute',
											left: -5,
											top: -6,
											width: 10,
											height: 10,
											borderRadius: '50%',
											bgcolor: 'error.main'
										}
									}}
								/>
							)}
							{layoutDayOrders(dayOrders).map(({ order, startMinutes, lane, laneCount }) => {
								const toneColors = statusToneColors[statusTone[order.status] ?? 'neutral'];
								// Una orden cerca del final de la cuadrícula (p. ej. 11:30 PM) se recorta en la última hora
								// en vez de salirse de la columna y crear scroll.
								const visibleSlotMinutes = Math.min(ORDER_SLOT_MINUTES, lastHour * 60 - startMinutes);

								return (
									<Paper
										key={order.id}
										component="button"
										type="button"
										elevation={0}
										title={[statusLabel[order.status], showCompanyBranch ? order.companyBranchName : null, order.clientAddress]
											.filter(Boolean)
											.join(' · ')}
										onClick={() => onOrderClick(order.id)}
										sx={{
											display: 'block',
											textAlign: 'left',
											font: 'inherit',
											color: 'inherit',
											border: 'none',
											cursor: 'pointer',
											'&:hover': { boxShadow: 2 },
											'&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 1 },
											position: 'absolute',
											top: ((startMinutes - firstHour * 60) / 60) * HOUR_HEIGHT_PX + 1,
											height: (visibleSlotMinutes / 60) * HOUR_HEIGHT_PX - 2,
											left: `calc(${(lane / laneCount) * 100}% + 2px)`,
											width: `calc(${100 / laneCount}% - 4px)`,
											overflow: 'hidden',
											px: 1,
											py: 0.5,
											borderLeft: 3,
											borderColor: toneColors.dot,
											borderRadius: 1
										}}
									>
										<Typography
											variant="caption"
											fontWeight={600}
											component="p"
											noWrap
										>
											{dayjs(order.date).format('h:mm A')} · {order.folio}
										</Typography>
										<Typography
											variant="body2"
											fontWeight={500}
											noWrap
										>
											{order.clientName}
										</Typography>
										<Typography
											variant="caption"
											color={order.assignedName ? 'text.secondary' : 'warning.main'}
											component="p"
											noWrap
										>
											{order.assignedName ?? 'Sin asignar'}
											{showCompanyBranch && ` · ${order.companyBranchName}`}
										</Typography>
									</Paper>
								);
							})}
						</Box>
					);
				})}
			</Box>
		</Box>
	);
}

export default WeekCalendar;
