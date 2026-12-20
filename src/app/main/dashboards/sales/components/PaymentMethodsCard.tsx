import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material';

import { PAYMENT_METHOD_LABEL } from 'src/app/main/orders/utils';
import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

interface PaymentMethodsCardProps {
	paymentMethods: ISalesDashboardResponse['paymentMethods'];
}

function PaymentMethodsCard({ paymentMethods }: PaymentMethodsCardProps) {
	return (
		<Paper
			elevation={0}
			sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 3, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}
		>
			<Stack
				direction="row"
				alignItems="center"
				spacing={0.5}
			>
				<Typography
					variant="subtitle1"
					fontWeight={600}
				>
					Cobrado por método de pago
				</Typography>
				<MetricInfoTooltip
					metricName="Cobrado por método de pago"
					meaning="Lo cobrado en órdenes de cortes de caja confirmados, según cómo pagó el cliente"
				/>
			</Stack>
			{paymentMethods.map((paymentMethod) => (
				<Box key={paymentMethod.method}>
					<Stack
						direction="row"
						justifyContent="space-between"
						sx={{ mb: 0.75 }}
					>
						<Typography variant="body2">{PAYMENT_METHOD_LABEL[paymentMethod.method]}</Typography>
						<Typography
							variant="body2"
							fontWeight={600}
						>
							{formatDashboardAmount(paymentMethod.amount)} · {paymentMethod.percent}%
						</Typography>
					</Stack>
					<LinearProgress
						variant="determinate"
						color="secondary"
						value={paymentMethod.percent}
						aria-label={PAYMENT_METHOD_LABEL[paymentMethod.method]}
						sx={{ height: 8, borderRadius: 4 }}
					/>
				</Box>
			))}
		</Paper>
	);
}

export default PaymentMethodsCard;
