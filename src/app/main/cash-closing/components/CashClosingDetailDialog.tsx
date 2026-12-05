import { useState } from 'react';
import {
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Paper,
	Stack,
	Typography
} from '@mui/material';
import dayjs from 'dayjs';

import { DATE_TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';
import { useQueryGetCashClosingDetail } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import CashClosingOrdersTable from './CashClosingOrdersTable';
import CashClosingStatusChip from './CashClosingStatusChip';
import ConfirmCashClosingDialog from './ConfirmCashClosingDialog';
import SummaryRow from './SummaryRow';
import TravelExpensesTable from './TravelExpensesTable';
import OrderDetailDialog from '../../orders/components/OrderDetailDialog/OrderDetailDialog';
import { formatCashAmount } from '../utils';

export interface CashClosingDetailDialogProps {
	/** Vacío = cerrado. */
	cashClosingId: string;
	/** Abre directo el diálogo de confirmación (botón "Confirmar" de la tabla). */
	openConfirmOnLoad?: boolean;
	onClose: () => void;
}

/** Detalle de un corte: el resumen, cada orden y, si está por confirmar, el botón para confirmarlo. */
function CashClosingDetailDialog({ cashClosingId, openConfirmOnLoad = false, onClose }: CashClosingDetailDialogProps) {
	const isOpen = Boolean(cashClosingId);
	const { data: cashClosing, isLoading } = useQueryGetCashClosingDetail({ cashClosingId }, isOpen);
	const [isConfirmOpen, setIsConfirmOpen] = useState(openConfirmOnLoad);
	const [openedOrderId, setOpenedOrderId] = useState('');

	const isAwaitingConfirmation = cashClosing?.status === ECashClosingStatus.SUBMITTED;
	const expectedCashAmount = cashClosing?.expectedCashAmount ?? 0;
	const declaredDifference = cashClosing?.declaredDifferenceAmount ?? 0;
	const receivedDifference = cashClosing?.confirmation?.receivedDifferenceAmount ?? 0;

	return (
		<>
			<Dialog
				open={isOpen}
				onClose={onClose}
				fullWidth
				maxWidth="md"
			>
				<DialogTitle sx={{ pb: 1 }}>
					<Stack
						direction="row"
						alignItems="center"
						justifyContent="space-between"
						spacing={1}
					>
						<Box>
							<Typography
								variant="h6"
								sx={{ fontWeight: 600 }}
							>
								{cashClosing ? `Corte de ${cashClosing.fumigatorName}` : 'Corte de caja'}
							</Typography>
							{cashClosing && (
								<Typography
									variant="body2"
									color="text.secondary"
								>
									{cashClosing.companyBranchName} · enviado el{' '}
									{dayjs(cashClosing.submittedAt).format(DATE_TIME_FORMAT)}
								</Typography>
							)}
						</Box>
						{cashClosing && <CashClosingStatusChip status={cashClosing.status} />}
					</Stack>
				</DialogTitle>

				<DialogContent dividers>
					{isLoading || !cashClosing ? (
						<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
							<CircularProgress size={28} />
						</Box>
					) : (
						<Stack spacing={2.5}>
							<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
								<Paper
									variant="outlined"
									sx={{ p: 2 }}
								>
									<Stack spacing={0.75}>
										<SummaryRow
											label="Efectivo cobrado"
											value={formatCashAmount(cashClosing.collectedCashAmount)}
										/>
										{cashClosing.expensesAmount > 0 && (
											<SummaryRow
												label="Gastos de viaje"
												value={formatCashAmount(-cashClosing.expensesAmount)}
												valueColor="error.main"
											/>
										)}
										<SummaryRow
											label={expectedCashAmount < 0 ? 'La oficina le debe' : 'Efectivo a entregar'}
											value={formatCashAmount(Math.abs(expectedCashAmount))}
										/>
										<SummaryRow
											label="Entregado por el técnico"
											value={formatCashAmount(cashClosing.declaredCashAmount)}
										/>
										<SummaryRow
											label="Diferencia"
											value={declaredDifference === 0 ? 'Sin diferencia' : formatCashAmount(declaredDifference)}
											valueColor={declaredDifference < 0 ? 'error.main' : undefined}
										/>
										{cashClosing.confirmation && (
											<SummaryRow
												label="Recibido por la oficina"
												value={formatCashAmount(cashClosing.confirmation.receivedCashAmount)}
												valueColor={receivedDifference < 0 ? 'error.main' : undefined}
											/>
										)}
									</Stack>
								</Paper>
								<Paper
									variant="outlined"
									sx={{ p: 2 }}
								>
									<Stack spacing={0.75}>
										<SummaryRow
											label="Transferencia"
											value={formatCashAmount(cashClosing.totals.transfer)}
										/>
										<SummaryRow
											label="Tarjeta"
											value={formatCashAmount(cashClosing.totals.card)}
										/>
										<SummaryRow
											label="No se cobró"
											value={`${cashClosing.totals.notCollectedCount} ${cashClosing.totals.notCollectedCount === 1 ? 'orden' : 'órdenes'}`}
										/>
									</Stack>
								</Paper>
							</Box>

							{(cashClosing.notes || cashClosing.confirmation) && (
								<Stack spacing={0.5}>
									{cashClosing.notes && (
										<Typography variant="body2">
											<b>Nota del técnico:</b> {cashClosing.notes}
										</Typography>
									)}
									{cashClosing.confirmation && (
										<Typography
											variant="body2"
											color="text.secondary"
										>
											Confirmado el {dayjs(cashClosing.confirmation.confirmedAt).format(DATE_TIME_FORMAT)}
											{cashClosing.confirmation.confirmedByName
												? ` por ${cashClosing.confirmation.confirmedByName}`
												: ''}
											{cashClosing.confirmation.officeNotes ? ` · ${cashClosing.confirmation.officeNotes}` : ''}
										</Typography>
									)}
								</Stack>
							)}

							{cashClosing.travelExpenses.length > 0 && (
								<TravelExpensesTable
									travelExpenses={cashClosing.travelExpenses}
									travelExpensesTotal={cashClosing.totals.travelExpenses}
								/>
							)}

							<CashClosingOrdersTable
								collectedOrders={cashClosing.collectedOrders}
								collectedOrdersPrice={cashClosing.totals.collectedOrdersPrice}
								collectedOrdersAmount={cashClosing.totals.collectedOrdersAmount}
								cancelledOrders={cashClosing.cancelledOrders}
								onOpenOrder={setOpenedOrderId}
							/>
						</Stack>
					)}
				</DialogContent>

				<DialogActions sx={{ px: 3, py: 2 }}>
					<Button
						color="inherit"
						onClick={onClose}
					>
						Cerrar
					</Button>
					{isAwaitingConfirmation && (
						<Button
							variant="contained"
							color="secondary"
							onClick={() => setIsConfirmOpen(true)}
						>
							Confirmar recepción
						</Button>
					)}
				</DialogActions>
			</Dialog>

			{cashClosing && isAwaitingConfirmation && (
				<ConfirmCashClosingDialog
					open={isConfirmOpen}
					cashClosing={cashClosing}
					onClose={() => setIsConfirmOpen(false)}
					onConfirmed={() => setIsConfirmOpen(false)}
				/>
			)}

			<OrderDetailDialog
				id={openedOrderId}
				open={Boolean(openedOrderId)}
				onClose={() => setOpenedOrderId('')}
			/>
		</>
	);
}

export default CashClosingDetailDialog;
