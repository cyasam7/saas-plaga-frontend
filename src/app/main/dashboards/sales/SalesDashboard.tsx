import { Box, CircularProgress, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import useTabParam from 'src/app/shared/hooks/useTabParam';
import { useQuerySalesDashboard } from 'src/app/requests/dashboards/useQuerySalesDashboard';
import { EOrdersDayFilter, EStatusOrder } from 'src/app/requests/orders/types';

import CancellationsCard from './components/CancellationsCard';
import ClientTypesCard from './components/ClientTypesCard';
import MissedOrdersCard from './components/MissedOrdersCard';
import PaymentMethodsCard from './components/PaymentMethodsCard';
import RegisteredVsPaidLineChart from './components/RegisteredVsPaidLineChart';
import SalesDashboardFilters from './components/SalesDashboardFilters';
import SalesKpiCards from './components/SalesKpiCards';
import TopClientsTable from './components/TopClientsTable';
import useSalesDashboardFilters from './hooks/useSalesDashboardFilters';
import { formatDashboardAmount } from './utils';

enum ESalesChartMetric {
	AMOUNT = 'amount',
	ORDERS = 'orders'
}

const CHART_METRIC_TABS = Object.values(ESalesChartMetric);

function SalesDashboard() {
	const theme = useTheme();
	const { filters, setPeriod, goToAdjacentPeriod, goToCurrentPeriod, setCustomDate, setCompanyBranchId } =
		useSalesDashboardFilters();
	const [chartMetric, setChartMetric] = useTabParam(CHART_METRIC_TABS);
	const isAmountChart = chartMetric === ESalesChartMetric.AMOUNT;
	const hasPeriod = Boolean(filters.dateFrom && filters.dateTo);
	const { data: salesDashboard, isLoading } = useQuerySalesDashboard(
		{
			dateFrom: filters.dateFrom ?? '',
			dateTo: filters.dateTo ?? '',
			companyBranchId: filters.companyBranchId || undefined
		},
		hasPeriod
	);
	const hasOrders =
		salesDashboard && salesDashboard.registeredOrdersCount + salesDashboard.cancellations.ordersCount > 0;
	const branchParams = filters.companyBranchId ? { companyBranchId: filters.companyBranchId } : {};
	const cancelledOrdersLink = `/orders/history?${new URLSearchParams({
		status: EStatusOrder.CANCELLED,
		dateFrom: filters.dateFrom ?? '',
		dateTo: filters.dateTo ?? '',
		...branchParams
	})}`;
	const missedOrdersLink = `/orders?${new URLSearchParams({ tabSelected: EOrdersDayFilter.PASSED, ...branchParams })}`;

	return (
		<PageLayout
			header={
				<SimpleHeader
					title="Ventas"
					subtitle="Órdenes registradas y pagadas en el periodo"
				/>
			}
			content={
				<div className="flex w-full flex-1 flex-col gap-16 p-16 sm:p-24">
					<SalesDashboardFilters
						filters={filters}
						onPeriodChange={setPeriod}
						onAdjacentPeriod={goToAdjacentPeriod}
						onCurrentPeriod={goToCurrentPeriod}
						onCustomDateChange={setCustomDate}
						onCompanyBranchChange={setCompanyBranchId}
					/>

					{!hasPeriod && (
						<EmptyState
							icon={EventOutlined}
							title="Elige el periodo"
							description="Selecciona la fecha inicial y final para ver las métricas."
						/>
					)}

					{hasPeriod && isLoading && (
						<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
							<CircularProgress size={28} />
						</Box>
					)}

					{hasPeriod && salesDashboard && !hasOrders && (
						<EmptyState
							icon={TrendingUpOutlined}
							title="Sin órdenes en el periodo"
							description="No hay órdenes registradas ni canceladas en estas fechas."
						/>
					)}

					{hasPeriod && salesDashboard && hasOrders && (
						<>
							<SalesKpiCards salesDashboard={salesDashboard} />

							<RegisteredVsPaidLineChart
								{...(isAmountChart
									? {
											title: 'Monto registrado vs pagado',
											meaning:
												'Precio de las órdenes registradas contra lo cobrado en cortes de caja confirmados, en cada tramo del periodo',
											timeline: salesDashboard.amountTimeline,
											registeredLabel: 'Registrado',
											paidLabel: 'Pagado',
											registeredColor: theme.palette.primary.main,
											paidColor: theme.palette.secondary.main,
											formatValue: formatDashboardAmount
										}
									: {
											title: 'Órdenes registradas vs pagadas',
											meaning:
												'Cuántas órdenes se registraron y cuántas ya entraron a un corte de caja confirmado, en cada tramo del periodo',
											timeline: salesDashboard.ordersTimeline,
											registeredLabel: 'Registradas',
											paidLabel: 'Pagadas',
											registeredColor: theme.palette.warning.dark,
											paidColor: theme.palette.warning.light,
											formatValue: (ordersCount: number) => String(ordersCount)
										})}
								metricSelector={
									<ToggleButtonGroup
										exclusive
										size="small"
										color="primary"
										value={chartMetric}
										onChange={(_event, nextChartMetric: ESalesChartMetric | null) =>
											nextChartMetric && setChartMetric(nextChartMetric)
										}
										aria-label="Dato de la gráfica"
									>
										<ToggleButton
											value={ESalesChartMetric.AMOUNT}
											sx={{ px: 1.5, textTransform: 'none' }}
										>
											Monto
										</ToggleButton>
										<ToggleButton
											value={ESalesChartMetric.ORDERS}
											sx={{ px: 1.5, textTransform: 'none' }}
										>
											Órdenes
										</ToggleButton>
									</ToggleButtonGroup>
								}
							/>

							<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
								<CancellationsCard
									cancellations={salesDashboard.cancellations}
									cancelledOrdersLink={cancelledOrdersLink}
								/>
								<MissedOrdersCard
									missedOrders={salesDashboard.missedOrders}
									missedOrdersLink={missedOrdersLink}
								/>
								<PaymentMethodsCard paymentMethods={salesDashboard.paymentMethods} />
								<ClientTypesCard clientTypes={salesDashboard.clientTypes} />
							</Box>

							<TopClientsTable topClients={salesDashboard.topClients} />
						</>
					)}
				</div>
			}
		/>
	);
}

export default SalesDashboard;
