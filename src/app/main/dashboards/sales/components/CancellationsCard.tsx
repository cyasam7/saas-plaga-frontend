import { Link, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { ECancelReason } from 'src/app/requests/orders/types';
import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

const CANCEL_REASON_LABEL: Record<ECancelReason, string> = {
	[ECancelReason.CLIENT_CANCELLED]: 'El cliente canceló',
	[ECancelReason.CLIENT_ABSENT]: 'Cliente ausente',
	[ECancelReason.CLIENT_RESCHEDULED]: 'El cliente reprogramó',
	[ECancelReason.ADDRESS_NOT_FOUND]: 'Dirección no encontrada',
	[ECancelReason.ACCESS_DENIED]: 'Sin acceso al lugar',
	[ECancelReason.OTHER]: 'Otro motivo'
};

interface CancellationsCardProps {
	cancellations: ISalesDashboardResponse['cancellations'];
	cancelledOrdersLink: string;
}

function CancellationsCard({ cancellations, cancelledOrdersLink }: CancellationsCardProps) {
	return (
		<Paper
			elevation={0}
			sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 3, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}
		>
			<Stack
				direction="row"
				flexWrap="wrap"
				justifyContent="space-between"
				alignItems="flex-start"
				useFlexGap
				spacing={1.5}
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
						Cancelaciones
					</Typography>
					<MetricInfoTooltip
						metricName="Cancelaciones"
						meaning="Órdenes del periodo que se cancelaron, con el monto que ya no se cobrará y su motivo. No cuentan como registradas;"
					/>
				</Stack>
				<Stack
					alignItems="flex-end"
					spacing={0.25}
				>
					<Typography
						variant="h6"
						fontWeight={700}
						sx={{ fontVariantNumeric: 'tabular-nums' }}
					>
						{formatDashboardAmount(cancellations.lostAmount)}
					</Typography>
					<Typography
						variant="caption"
						fontWeight={600}
						color="error.main"
					>
						{cancellations.percentOfPeriodOrders}% de las órdenes del periodo
					</Typography>
				</Stack>
			</Stack>
			{cancellations.reasons.length === 0 ? (
				<Typography
					variant="body2"
					color="text.secondary"
				>
					No hubo cancelaciones en el periodo.
				</Typography>
			) : (
				<Stack>
					{cancellations.reasons.map((cancelReason) => (
						<Stack
							key={cancelReason.reason ?? 'none'}
							direction="row"
							justifyContent="space-between"
							spacing={2}
							sx={{ py: 1.5, borderBottom: 1, borderColor: 'divider' }}
						>
							<Typography
								variant="body2"
								fontWeight={500}
							>
								{cancelReason.reason ? CANCEL_REASON_LABEL[cancelReason.reason] : 'Sin motivo registrado'}
							</Typography>
							<Typography
								variant="body2"
								fontWeight={600}
							>
								{cancelReason.count} · {cancelReason.percent}%
							</Typography>
						</Stack>
					))}
				</Stack>
			)}
			{cancellations.ordersCount > 0 && (
				<Link
					component={RouterLink}
					to={cancelledOrdersLink}
					variant="body2"
					fontWeight={600}
					sx={{ mt: 'auto' }}
				>
					Ver {cancellations.ordersCount === 1 ? 'la cancelada' : `las ${cancellations.ordersCount}`} en el historial de
					órdenes
				</Link>
			)}
		</Paper>
	);
}

export default CancellationsCard;
