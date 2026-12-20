import { Box, Paper, Stack, Typography } from '@mui/material';

import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

interface SalesKpiCardsProps {
	salesDashboard: ISalesDashboardResponse;
}

function SalesKpiCards({ salesDashboard }: SalesKpiCardsProps) {
	const kpiCards = [
		{
			label: 'Monto registrado',
			value: formatDashboardAmount(salesDashboard.registeredAmount),
			meaning: 'Suma del precio de las órdenes del periodo, sin contar canceladas'
		},
		{
			label: 'Monto pagado',
			value: formatDashboardAmount(salesDashboard.paidAmount),
			meaning: 'Lo cobrado en órdenes de cortes de caja ya confirmados'
		},
		{
			label: 'Pendiente de pago',
			value: formatDashboardAmount(salesDashboard.pendingPaymentAmount),
			meaning: 'Lo registrado que aún no entra a un corte de caja confirmado'
		},
		{
			label: 'Órdenes registradas',
			value: String(salesDashboard.registeredOrdersCount),
			meaning: 'Órdenes programadas en el periodo, sin contar canceladas'
		},
		{
			label: 'Órdenes pagadas',
			value: String(salesDashboard.paidOrdersCount),
			meaning: 'Órdenes incluidas en cortes de caja ya confirmados'
		},
		{
			label: 'Órdenes pendientes de pago',
			value: String(salesDashboard.pendingPaymentOrdersCount),
			meaning: 'Órdenes registradas que aún no entran a un corte de caja confirmado'
		}
	];

	return (
		<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 2 }}>
			{kpiCards.map((kpiCard) => (
				<Paper
					key={kpiCard.label}
					elevation={0}
					sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}
				>
					<Stack
						direction="row"
						justifyContent="space-between"
						alignItems="center"
						spacing={1}
					>
						<Typography
							variant="body2"
							fontWeight={600}
							color="text.secondary"
						>
							{kpiCard.label}
						</Typography>
						<MetricInfoTooltip
							metricName={kpiCard.label}
							meaning={kpiCard.meaning}
						/>
					</Stack>
					<Typography
						variant="h5"
						fontWeight={700}
						sx={{ fontVariantNumeric: 'tabular-nums' }}
					>
						{kpiCard.value}
					</Typography>
				</Paper>
			))}
		</Box>
	);
}

export default SalesKpiCards;
