import { Box, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';

import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';

import { CLIENT_TYPE_LABEL, formatDashboardAmount } from '../utils';
import MetricInfoTooltip from './MetricInfoTooltip';

const NUMBER_CELL_SX = { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const;

interface TopClientsTableProps {
	topClients: ISalesDashboardResponse['topClients'];
}

function TopClientsTable({ topClients }: TopClientsTableProps) {
	return (
		<Paper
			elevation={0}
			sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
		>
			<Stack
				direction="row"
				alignItems="center"
				spacing={0.5}
				sx={{ px: 2.5, pt: 2.5, pb: 1 }}
			>
				<Typography
					variant="subtitle1"
					fontWeight={600}
				>
					Clientes con más ingresos
				</Typography>
				<MetricInfoTooltip
					metricName="Clientes con más ingresos"
					meaning="Los 5 clientes con mayor monto registrado en el periodo y cuánto de eso ya está pagado"
				/>
			</Stack>
			{topClients.length === 0 ? (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ px: 2.5, pb: 2.5 }}
				>
					Sin órdenes registradas en el periodo.
				</Typography>
			) : (
				<Box sx={{ overflowX: 'auto' }}>
					<Table
						size="small"
						sx={{ minWidth: 600 }}
					>
						<TableHead>
							<TableRow>
								<TableCell>Cliente</TableCell>
								<TableCell>Tipo</TableCell>
								<TableCell sx={NUMBER_CELL_SX}>Órdenes</TableCell>
								<TableCell sx={NUMBER_CELL_SX}>Registrado</TableCell>
								<TableCell sx={NUMBER_CELL_SX}>Pagado</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{topClients.map((topClient) => (
								<TableRow key={topClient.clientId ?? topClient.clientName}>
									<TableCell sx={{ fontWeight: 500 }}>{topClient.clientName}</TableCell>
									<TableCell>{topClient.clientType ? CLIENT_TYPE_LABEL[topClient.clientType] : '—'}</TableCell>
									<TableCell sx={NUMBER_CELL_SX}>{topClient.registeredOrdersCount}</TableCell>
									<TableCell sx={NUMBER_CELL_SX}>{formatDashboardAmount(topClient.registeredAmount)}</TableCell>
									<TableCell sx={NUMBER_CELL_SX}>{formatDashboardAmount(topClient.paidAmount)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</Box>
			)}
		</Paper>
	);
}

export default TopClientsTable;
