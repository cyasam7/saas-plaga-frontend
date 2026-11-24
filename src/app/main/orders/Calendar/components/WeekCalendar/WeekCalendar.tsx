import { Box, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import dayjs, { Dayjs } from 'dayjs';

import { IOrdersCalendarResponse } from 'src/app/requests/orders/useQueryOrdersCalendar';
import { statusLabel, statusTone, statusToneColors } from '../../../utils';

const DAYS_IN_WEEK = 7;

interface WeekCalendarProps {
	weekStart: Dayjs;
	orders: IOrdersCalendarResponse['orders'];
}

/** Siete columnas (lunes a domingo) con las órdenes de cada día en orden de hora. */
function WeekCalendar({ weekStart, orders }: WeekCalendarProps) {
	const today = dayjs();
	const weekDays = Array.from({ length: DAYS_IN_WEEK }, (_, dayOffset) => weekStart.add(dayOffset, 'day'));

	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: `repeat(${DAYS_IN_WEEK}, minmax(160px, 1fr))`,
				gap: 1,
				overflowX: 'auto',
				flex: 1,
				minHeight: 0
			}}
		>
			{weekDays.map((weekDay) => {
				const isToday = weekDay.isSame(today, 'day');
				const dayOrders = orders.filter((order) => dayjs(order.date).isSame(weekDay, 'day'));

				return (
					<Stack
						key={weekDay.format('YYYY-MM-DD')}
						spacing={1}
						sx={{
							p: 1,
							borderRadius: 1.5,
							minHeight: 240,
							bgcolor: (theme) => (isToday ? alpha(theme.palette.primary.main, 0.06) : 'action.hover')
						}}
					>
						<Box sx={{ px: 0.5 }}>
							<Typography
								variant="caption"
								color="text.secondary"
								sx={{ textTransform: 'capitalize' }}
							>
								{weekDay.format('dddd')}
							</Typography>
							<Typography
								variant="subtitle1"
								fontWeight={700}
								color={isToday ? 'primary.main' : 'text.primary'}
							>
								{weekDay.format('D MMM')}
								<Typography
									component="span"
									variant="caption"
									color="text.secondary"
									sx={{ ml: 1 }}
								>
									{dayOrders.length} {dayOrders.length === 1 ? 'orden' : 'órdenes'}
								</Typography>
							</Typography>
						</Box>

						{dayOrders.map((order) => {
							const toneColors = statusToneColors[statusTone[order.status] ?? 'neutral'];

							return (
								<Paper
									key={order.id}
									elevation={0}
									title={statusLabel[order.status]}
									sx={{ p: 1, borderLeft: 3, borderColor: toneColors.dot, borderRadius: 1 }}
								>
									<Typography
										variant="caption"
										fontWeight={600}
									>
										{dayjs(order.date).format('h:mm A')} · {order.folio}
									</Typography>
									<Typography
										variant="body2"
										fontWeight={500}
										noWrap
										title={order.clientName}
									>
										{order.clientName}
									</Typography>
									<Typography
										variant="caption"
										color="text.secondary"
										component="p"
										noWrap
										title={order.clientAddress}
									>
										{order.clientAddress}
									</Typography>
									<Typography
										variant="caption"
										color={order.assignedName ? 'text.secondary' : 'warning.main'}
										component="p"
										noWrap
									>
										{order.assignedName ?? 'Sin asignar'}
									</Typography>
								</Paper>
							);
						})}
					</Stack>
				);
			})}
		</Box>
	);
}

export default WeekCalendar;
