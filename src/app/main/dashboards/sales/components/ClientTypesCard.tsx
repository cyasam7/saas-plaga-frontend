import { Box, Paper, Stack, Typography } from '@mui/material';

import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { CLIENT_TYPE_LABEL, formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

const CLIENT_TYPE_COLORS = ['primary.main', 'warning.main', 'grey.400'];

interface ClientTypesCardProps {
	clientTypes: ISalesDashboardResponse['clientTypes'];
}

function ClientTypesCard({ clientTypes }: ClientTypesCardProps) {
	const clientTypeStats = [
		{ label: 'Clientes nuevos', value: String(clientTypes.newClientsCount) },
		{
			label: 'Con seguimiento programado',
			value: clientTypes.followUpPercent === null ? '—' : `${clientTypes.followUpPercent}%`
		}
	];

	return (
		<Paper
			elevation={0}
			sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 3, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}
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
					Ingresos por tipo de cliente
				</Typography>
				<MetricInfoTooltip
					metricName="Ingresos por tipo de cliente"
					meaning="Monto registrado según el tipo de cliente. Clientes nuevos: dados de alta en el periodo. Con seguimiento: órdenes que ya tienen su siguiente servicio programado"
				/>
			</Stack>
			<Stack
				direction="row"
				sx={{ height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: 'action.hover' }}
			>
				{clientTypes.types.map((clientType, clientTypeIndex) => (
					<Box
						key={clientType.clientType ?? 'unknown'}
						sx={{ width: `${clientType.percent}%`, backgroundColor: CLIENT_TYPE_COLORS[clientTypeIndex] }}
					/>
				))}
			</Stack>
			<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 2 }}>
				{clientTypes.types.map((clientType, clientTypeIndex) => (
					<Stack
						key={clientType.clientType ?? 'unknown'}
						spacing={0.5}
						sx={{ pl: 1.5, borderLeft: 3, borderColor: CLIENT_TYPE_COLORS[clientTypeIndex] }}
					>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							{clientType.clientType ? CLIENT_TYPE_LABEL[clientType.clientType] : 'Sin tipo'}
						</Typography>
						<Typography
							variant="h6"
							fontWeight={700}
							sx={{ fontVariantNumeric: 'tabular-nums' }}
						>
							{formatDashboardAmount(clientType.amount)}
						</Typography>
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{clientType.ordersCount} {clientType.ordersCount === 1 ? 'orden' : 'órdenes'} · {clientType.percent}%
						</Typography>
					</Stack>
				))}
			</Box>
			<Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
				{clientTypeStats.map((clientTypeStat) => (
					<Box
						key={clientTypeStat.label}
						sx={{ backgroundColor: 'action.hover', borderRadius: 1.5, px: 1.75, py: 1.5 }}
					>
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{clientTypeStat.label}
						</Typography>
						<Typography
							variant="subtitle1"
							fontWeight={700}
						>
							{clientTypeStat.value}
						</Typography>
					</Box>
				))}
			</Box>
		</Paper>
	);
}

export default ClientTypesCard;
