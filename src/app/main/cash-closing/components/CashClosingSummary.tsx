import { Divider, Paper, Stack, Typography } from '@mui/material';

import { IGetCashClosingDetailResponse } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import SummaryRow from './SummaryRow';
import { formatCashAmount, formatCashDifference, getCashDifferenceColor } from '../utils';

export interface CashClosingSummaryProps {
	cashClosing: IGetCashClosingDetailResponse;
}

/** Resumen del corte como recibo: cobrado − gastos = a entregar, y su diferencia como resultado. */
function CashClosingSummary({ cashClosing }: CashClosingSummaryProps) {
	const { expectedCashAmount, declaredDifferenceAmount, confirmation, totals } = cashClosing;

	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={2}
			alignItems="stretch"
		>
			<Paper
				variant="outlined"
				sx={{ p: 2, flex: 2 }}
			>
				<Typography
					variant="overline"
					color="text.secondary"
				>
					Efectivo
				</Typography>
				<Stack spacing={0.75}>
					<SummaryRow
						label="Cobrado en órdenes"
						value={formatCashAmount(cashClosing.collectedCashAmount)}
					/>
					{cashClosing.expensesAmount > 0 && (
						<SummaryRow
							label={`Gastos de viaje (${cashClosing.travelExpenses.length})`}
							value={formatCashAmount(-cashClosing.expensesAmount)}
						/>
					)}
					<Divider />
					<SummaryRow
						label={expectedCashAmount < 0 ? 'La oficina le debe' : 'Efectivo a entregar'}
						value={formatCashAmount(Math.abs(expectedCashAmount))}
						isHighlighted
					/>
					<SummaryRow
						label="Declarado por el técnico"
						value={formatCashAmount(cashClosing.declaredCashAmount)}
					/>
					{confirmation && (
						<SummaryRow
							label="Recibido por la oficina"
							value={formatCashAmount(confirmation.receivedCashAmount)}
						/>
					)}
					<Divider />
					{confirmation ? (
						<>
							<SummaryRow
								label="Resultado al recibir"
								value={formatCashDifference(confirmation.receivedDifferenceAmount)}
								valueColor={getCashDifferenceColor(confirmation.receivedDifferenceAmount)}
								isHighlighted
							/>
							<Typography
								variant="caption"
								color="text.secondary"
								textAlign="right"
							>
								Según lo declarado: {formatCashDifference(declaredDifferenceAmount)}
							</Typography>
						</>
					) : (
						<SummaryRow
							label="Según lo declarado"
							value={formatCashDifference(declaredDifferenceAmount)}
							valueColor={getCashDifferenceColor(declaredDifferenceAmount)}
							isHighlighted
						/>
					)}
				</Stack>
			</Paper>

			<Paper
				variant="outlined"
				sx={{ p: 2, flex: 1, bgcolor: 'background.default' }}
			>
				<Typography
					variant="overline"
					color="text.secondary"
				>
					Otros métodos
				</Typography>
				<Stack spacing={0.75}>
					<SummaryRow
						label="Transferencia"
						value={formatCashAmount(totals.transfer)}
					/>
					<SummaryRow
						label="Tarjeta"
						value={formatCashAmount(totals.card)}
					/>
					<SummaryRow
						label="No se cobró"
						value={`${totals.notCollectedCount} ${totals.notCollectedCount === 1 ? 'orden' : 'órdenes'}`}
					/>
				</Stack>
			</Paper>
		</Stack>
	);
}

export default CashClosingSummary;
