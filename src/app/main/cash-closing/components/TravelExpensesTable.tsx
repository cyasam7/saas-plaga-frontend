import { Box, Link, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { IGetCashClosingDetailResponse } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import { TRAVEL_EXPENSE_CATEGORY_LABEL, formatCashAmount } from '../utils';

export interface TravelExpensesTableProps {
	travelExpenses: IGetCashClosingDetailResponse['travelExpenses'];
}

const NUMBER_CELL_SX = { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;

/** Gastos de viaje del corte, cada uno con su ticket: se restan del efectivo a entregar. */
function TravelExpensesTable({ travelExpenses }: TravelExpensesTableProps) {
	const travelExpensesTotal = travelExpenses.reduce((total, travelExpense) => total + travelExpense.amount, 0);

	return (
		<Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
			<Table
				size="small"
				sx={{ minWidth: 560 }}
			>
				<TableHead>
					<TableRow>
						<TableCell>Gasto de viaje</TableCell>
						<TableCell>Hora</TableCell>
						<TableCell>Nota</TableCell>
						<TableCell>Ticket</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>Monto</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{travelExpenses.map((travelExpense) => (
						<TableRow key={travelExpense.id}>
							<TableCell>{TRAVEL_EXPENSE_CATEGORY_LABEL[travelExpense.category]}</TableCell>
							<TableCell sx={{ whiteSpace: 'nowrap' }}>{dayjs(travelExpense.spentAt).format(TIME_FORMAT)}</TableCell>
							<TableCell>{travelExpense.note || '—'}</TableCell>
							<TableCell>
								{travelExpense.receiptUrl ? (
									<Link
										href={travelExpense.receiptUrl}
										target="_blank"
										rel="noopener noreferrer"
									>
										Ver foto
									</Link>
								) : (
									<Typography
										variant="body2"
										color="text.secondary"
									>
										Sin ticket
									</Typography>
								)}
							</TableCell>
							<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(travelExpense.amount)}</TableCell>
						</TableRow>
					))}
					<TableRow sx={{ '& td': { fontWeight: 700, borderBottom: 0 } }}>
						<TableCell colSpan={4}>Total gastos</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(travelExpensesTotal)}</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		</Box>
	);
}

export default TravelExpensesTable;
