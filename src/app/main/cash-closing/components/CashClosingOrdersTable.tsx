import { Box, Link, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { EPaymentMethod } from 'src/app/requests/orders/types';
import { IGetCashClosingDetailResponse } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import { PAYMENT_METHOD_LABEL } from '../../orders/utils';
import { formatCashAmount } from '../utils';

export interface CashClosingOrdersTableProps {
	collectedOrders: IGetCashClosingDetailResponse['collectedOrders'];
	cancelledOrders: IGetCashClosingDetailResponse['cancelledOrders'];
	onOpenOrder: (orderId: string) => void;
}

const NUMBER_CELL_SX = { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;

/**
 * Cada orden del corte en una fila: lo que costaba, cómo se cobró y cuánto. Los totales son la suma de
 * estas filas, así la oficina puede revisarlos línea por línea.
 */
function CashClosingOrdersTable({ collectedOrders, cancelledOrders, onOpenOrder }: CashClosingOrdersTableProps) {
	const totalPrice = collectedOrders.reduce((total, order) => total + order.price, 0);
	const totalCollected = collectedOrders.reduce((total, order) => total + order.amountCollected, 0);

	return (
		<Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
			<Table
				size="small"
				sx={{ minWidth: 760 }}
			>
				<TableHead>
					<TableRow>
						<TableCell>Folio</TableCell>
						<TableCell>Hora</TableCell>
						<TableCell>Cliente</TableCell>
						<TableCell>Servicio</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>Precio</TableCell>
						<TableCell>Método</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>Cobrado</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>Vs. precio</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{collectedOrders.map((collectedOrder) => {
						// "No se cobró" ya explica que va en $0: no se marca como faltante.
						const differenceAgainstPrice =
							collectedOrder.paymentMethod === EPaymentMethod.NOT_COLLECTED
								? 0
								: collectedOrder.amountCollected - collectedOrder.price;

						return (
							<TableRow key={collectedOrder.id}>
								<TableCell>
									<Link
										component="button"
										type="button"
										variant="body2"
										fontFamily="monospace"
										onClick={() => onOpenOrder(collectedOrder.id)}
									>
										{collectedOrder.folio}
									</Link>
								</TableCell>
								<TableCell sx={{ whiteSpace: 'nowrap' }}>
									{collectedOrder.finishedAt ? dayjs(collectedOrder.finishedAt).format(TIME_FORMAT) : '—'}
								</TableCell>
								<TableCell>
									<Typography variant="body2">{collectedOrder.clientName}</Typography>
									<Typography
										variant="caption"
										color="text.secondary"
									>
										{collectedOrder.clientAddress}
									</Typography>
								</TableCell>
								<TableCell>{collectedOrder.serviceLabels.join(', ') || '—'}</TableCell>
								<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(collectedOrder.price)}</TableCell>
								<TableCell sx={{ whiteSpace: 'nowrap' }}>
									{PAYMENT_METHOD_LABEL[collectedOrder.paymentMethod]}
								</TableCell>
								<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(collectedOrder.amountCollected)}</TableCell>
								<TableCell
									sx={{
										...NUMBER_CELL_SX,
										color: differenceAgainstPrice < 0 ? 'error.main' : 'text.secondary',
										fontWeight: differenceAgainstPrice === 0 ? 'normal' : 600
									}}
								>
									{differenceAgainstPrice === 0 ? '—' : formatCashAmount(differenceAgainstPrice)}
								</TableCell>
							</TableRow>
						);
					})}

					<TableRow sx={{ '& td': { fontWeight: 700, borderBottomWidth: cancelledOrders.length ? 1 : 0 } }}>
						<TableCell colSpan={4}>Total cobradas</TableCell>
						<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(totalPrice)}</TableCell>
						<TableCell />
						<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(totalCollected)}</TableCell>
						<TableCell />
					</TableRow>

					{cancelledOrders.length > 0 && (
						<TableRow>
							<TableCell
								colSpan={8}
								sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 600, letterSpacing: 0.6, pt: 2 }}
							>
								CANCELADAS · NO CUENTAN EN LOS TOTALES
							</TableCell>
						</TableRow>
					)}
					{cancelledOrders.map((cancelledOrder) => (
						<TableRow
							key={cancelledOrder.id}
							sx={{ '& td': { color: 'text.secondary' } }}
						>
							<TableCell sx={{ fontFamily: 'monospace' }}>{cancelledOrder.folio}</TableCell>
							<TableCell sx={{ whiteSpace: 'nowrap' }}>
								{cancelledOrder.cancelledAt ? dayjs(cancelledOrder.cancelledAt).format(TIME_FORMAT) : '—'}
							</TableCell>
							<TableCell>{cancelledOrder.clientName}</TableCell>
							<TableCell>{cancelledOrder.serviceLabels.join(', ') || '—'}</TableCell>
							<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(cancelledOrder.price)}</TableCell>
							<TableCell>Cancelada</TableCell>
							<TableCell sx={NUMBER_CELL_SX}>{formatCashAmount(0)}</TableCell>
							<TableCell>{cancelledOrder.cancelReasonLabel}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</Box>
	);
}

export default CashClosingOrdersTable;
