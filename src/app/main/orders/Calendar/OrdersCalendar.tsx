import { Button, IconButton, Stack, Typography } from '@mui/material';
import { ArrowBack, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import PageContentCard from 'app/shared/components/PageContentCard/PageContentCard';
import { useQueryOrdersCalendar } from 'src/app/requests/orders/useQueryOrdersCalendar';

import FumigatorFilter from '../components/HeaderFilters/FumigatorFilter';
import WeekCalendar from './components/WeekCalendar/WeekCalendar';
import useOrdersCalendarFilters from './hooks/useOrdersCalendarFilters';

function OrdersCalendar() {
	const { weekStart, fumigatorId, query, setWeekStart, setFumigatorId } = useOrdersCalendarFilters();
	const { data: calendar = { orders: [] }, isLoading } = useQueryOrdersCalendar(query);

	const weekEnd = weekStart.add(6, 'day');
	const weekLabel = `${weekStart.format('D MMM')} – ${weekEnd.format('D MMM YYYY')}`;
	const isCurrentWeek = weekStart.isSame(dayjs().startOf('week'), 'day');

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Calendario de órdenes"
					subtitle={`Semana del ${weekLabel}${
						isLoading ? '' : ` · ${calendar.orders.length} ${calendar.orders.length === 1 ? 'orden' : 'órdenes'}`
					}`}
					actions={
						<Button
							component={Link}
							to="/orders"
							variant="outlined"
							startIcon={<ArrowBack />}
						>
							Volver a órdenes
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-0">
					<PageContentCard
						filters={
							<Stack
								direction={{ xs: 'column', sm: 'row' }}
								alignItems={{ xs: 'stretch', sm: 'center' }}
								justifyContent="space-between"
								spacing={2}
							>
								<Stack
									direction="row"
									alignItems="center"
									spacing={1}
								>
									<IconButton
										aria-label="Semana anterior"
										onClick={() => setWeekStart(weekStart.subtract(1, 'week'))}
									>
										<ChevronLeft />
									</IconButton>
									<Typography
										fontWeight={600}
										sx={{ minWidth: 170, textAlign: 'center' }}
									>
										{weekLabel}
									</Typography>
									<IconButton
										aria-label="Semana siguiente"
										onClick={() => setWeekStart(weekStart.add(1, 'week'))}
									>
										<ChevronRight />
									</IconButton>
									<Button
										size="small"
										disabled={isCurrentWeek}
										onClick={() => setWeekStart(dayjs().startOf('week'))}
									>
										Esta semana
									</Button>
								</Stack>
								<FumigatorFilter
									value={fumigatorId}
									onChange={setFumigatorId}
								/>
							</Stack>
						}
						sx={{ flex: 1, minHeight: 0 }}
					>
						<WeekCalendar
							weekStart={weekStart}
							orders={calendar.orders}
						/>
					</PageContentCard>
				</div>
			}
		/>
	);
}

export default OrdersCalendar;
