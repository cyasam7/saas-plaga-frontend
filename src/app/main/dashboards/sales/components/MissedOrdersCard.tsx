import { Link, Paper, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { Link as RouterLink } from 'react-router-dom';

import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

interface MissedOrdersCardProps {
	missedOrders: ISalesDashboardResponse['missedOrders'];
	missedOrdersLink: string;
}

function MissedOrdersCard({ missedOrders, missedOrdersLink }: MissedOrdersCardProps) {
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
						Órdenes no visitadas
					</Typography>
					<MetricInfoTooltip
						metricName="Órdenes no visitadas"
						meaning="Órdenes que pasaron su hora programada sin que el técnico las iniciara; siguen contando como registradas"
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
						{formatDashboardAmount(missedOrders.amount)}
					</Typography>
					<Typography
						variant="caption"
						fontWeight={600}
						color="warning.dark"
					>
						{missedOrders.percentOfRegistered}% de las registradas
					</Typography>
				</Stack>
			</Stack>
			{missedOrders.latestOrders.length === 0 ? (
				<Typography
					variant="body2"
					color="text.secondary"
				>
					Todas las órdenes del periodo se atendieron.
				</Typography>
			) : (
				<Stack>
					{missedOrders.latestOrders.map((missedOrder) => (
						<Link
							key={missedOrder.id}
							component={RouterLink}
							to={`/orders/${missedOrder.id}/view`}
							underline="none"
							color="inherit"
							sx={{
								display: 'grid',
								gridTemplateColumns: 'minmax(0, 1fr) auto',
								columnGap: 2,
								rowGap: 0.5,
								py: 1.5,
								borderBottom: 1,
								borderColor: 'divider',
								'&:hover': { backgroundColor: 'action.hover' }
							}}
						>
							<Typography
								variant="body2"
								fontWeight={500}
								noWrap
							>
								{missedOrder.clientName}
							</Typography>
							<Typography
								variant="body2"
								fontWeight={600}
								textAlign="right"
							>
								{formatDashboardAmount(missedOrder.price)}
							</Typography>
							<Typography
								variant="caption"
								color="text.secondary"
							>
								{missedOrder.folioNumber} · {dayjs(missedOrder.date).format('D MMM, HH:mm')}
							</Typography>
							<Typography
								variant="caption"
								color="text.secondary"
								textAlign="right"
							>
								{missedOrder.fumigatorName ?? 'Sin asignar'}
							</Typography>
						</Link>
					))}
				</Stack>
			)}
			{missedOrders.ordersCount > 0 && (
				<Link
					component={RouterLink}
					to={missedOrdersLink}
					variant="body2"
					fontWeight={600}
					sx={{ mt: 'auto' }}
				>
					Ver las no visitadas en el panel de órdenes
				</Link>
			)}
		</Paper>
	);
}

export default MissedOrdersCard;
