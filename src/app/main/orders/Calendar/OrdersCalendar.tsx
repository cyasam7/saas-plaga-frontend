import { Autocomplete, Button, IconButton, Stack, TextField, Typography } from '@mui/material';
import { ArrowBack, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import PageContentCard from 'app/shared/components/PageContentCard/PageContentCard';
import { useQueryOrdersCalendar } from 'src/app/requests/orders/useQueryOrdersCalendar';

import { EStatusOrder } from 'src/app/requests/orders/types';

import { useAuth } from 'src/app/core/auth/AuthRouteProvider';

import CompanyBranchFilter from '../components/HeaderFilters/CompanyBranchFilter';
import FumigatorFilter from '../components/HeaderFilters/FumigatorFilter';
import OrderDetailDialog from '../components/OrderDetailDialog/OrderDetailDialog';
import { OPERATIONAL_STATUSES, ROLES_FILTERING_BY_COMPANY_BRANCH, translateOrderStatus } from '../utils';
import WeekCalendar from './components/WeekCalendar/WeekCalendar';
import useOrdersCalendarFilters from './hooks/useOrdersCalendarFilters';

function OrdersCalendar() {
	const {
		weekStart,
		fumigatorId,
		statuses,
		companyBranchId,
		query,
		setWeekStart,
		setFumigatorId,
		setStatuses,
		setCompanyBranchId
	} = useOrdersCalendarFilters();
	// Un coordinador solo ve su sucursal: no hace falta mostrarla en cada orden.
	const canSeeCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);
	const { data: calendar = { orders: [] }, isLoading } = useQueryOrdersCalendar(query);
	// Cadena vacía = ningún detalle abierto.
	const [selectedOrderId, setSelectedOrderId] = useState('');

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
								<Stack
									direction={{ xs: 'column', sm: 'row' }}
									spacing={2}
								>
									<Autocomplete
										multiple
										size="small"
										options={OPERATIONAL_STATUSES}
										value={statuses}
										getOptionLabel={translateOrderStatus}
										onChange={(_, selectedStatuses) => setStatuses(selectedStatuses as EStatusOrder[])}
										renderInput={(params) => (
											<TextField
												{...params}
												label="Estatus"
												placeholder={statuses.length ? undefined : 'Todos'}
											/>
										)}
										sx={{ minWidth: 240 }}
									/>
									<FumigatorFilter
										value={fumigatorId}
										onChange={setFumigatorId}
									/>
									<CompanyBranchFilter
										value={companyBranchId}
										onChange={setCompanyBranchId}
									/>
								</Stack>
							</Stack>
						}
						sx={{ flex: 1, minHeight: 0 }}
					>
						<WeekCalendar
							weekStart={weekStart}
							orders={calendar.orders}
							onOrderClick={setSelectedOrderId}
							showCompanyBranch={canSeeCompanyBranch}
						/>
					</PageContentCard>
					<OrderDetailDialog
						id={selectedOrderId}
						open={Boolean(selectedOrderId)}
						onClose={() => setSelectedOrderId('')}
					/>
				</div>
			}
		/>
	);
}

export default OrdersCalendar;
