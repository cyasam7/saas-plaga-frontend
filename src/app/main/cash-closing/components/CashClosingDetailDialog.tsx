import { useState } from 'react';
import {
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	IconButton,
	Paper,
	Stack,
	Typography
} from '@mui/material';
import { Close, ErrorOutline } from '@mui/icons-material';
import dayjs from 'dayjs';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { DATE_TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';
import { useQueryGetCashClosingDetail } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import CashClosingOrdersTable from './CashClosingOrdersTable';
import CashClosingStatusChip from './CashClosingStatusChip';
import CashClosingSummary from './CashClosingSummary';
import ConfirmCashClosingDialog from './ConfirmCashClosingDialog';
import TravelExpensesTable from './TravelExpensesTable';
import OrderDetailDialog from '../../orders/components/OrderDetailDialog/OrderDetailDialog';

export interface CashClosingDetailDialogProps {
	/** Vacío = cerrado. */
	cashClosingId: string;
	onClose: () => void;
}

function CashClosingDetailDialog({ cashClosingId, onClose }: CashClosingDetailDialogProps) {
	const isOpen = Boolean(cashClosingId);
	const { data: cashClosing, isLoading, isError, refetch } = useQueryGetCashClosingDetail({ cashClosingId }, isOpen);
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	const [openedOrderId, setOpenedOrderId] = useState('');

	const isAwaitingConfirmation = cashClosing?.status === ECashClosingStatus.SUBMITTED;
	const ordersCount = (cashClosing?.collectedOrders.length ?? 0) + (cashClosing?.cancelledOrders.length ?? 0);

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
						alignItems="flex-start"
						justifyContent="space-between"
						spacing={2}
					>
						<Box sx={{ minWidth: 0 }}>
							<Typography
								variant="h6"
								component="span"
								sx={{ display: 'block', fontWeight: 600 }}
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
						<Stack
							direction="row"
							alignItems="center"
							spacing={1}
						>
							{cashClosing && <CashClosingStatusChip status={cashClosing.status} />}
							<IconButton
								aria-label="Cerrar"
								onClick={onClose}
								sx={{ mt: -0.5, mr: -0.5 }}
							>
								<Close />
							</IconButton>
						</Stack>
					</Stack>
				</DialogTitle>

				<DialogContent dividers>
					{isError ? (
						<EmptyState
							icon={ErrorOutline}
							title="No se pudo cargar el corte"
							description="Revisa tu conexión e inténtalo de nuevo."
							action={
								<Button
									variant="outlined"
									onClick={() => refetch()}
								>
									Reintentar
								</Button>
							}
						/>
					) : isLoading || !cashClosing ? (
						<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
							<CircularProgress size={28} />
						</Box>
					) : (
						<Stack spacing={3}>
							<CashClosingSummary cashClosing={cashClosing} />

							{cashClosing.notes && (
								<Typography variant="body2">
									<b>Nota del técnico:</b> {cashClosing.notes}
								</Typography>
							)}

							<Stack spacing={1}>
								<Typography variant="subtitle2">Órdenes ({ordersCount})</Typography>
								<CashClosingOrdersTable
									collectedOrders={cashClosing.collectedOrders}
									collectedOrdersPrice={cashClosing.totals.collectedOrdersPrice}
									collectedOrdersAmount={cashClosing.totals.collectedOrdersAmount}
									cancelledOrders={cashClosing.cancelledOrders}
									onOpenOrder={setOpenedOrderId}
								/>
							</Stack>

							{cashClosing.travelExpenses.length > 0 && (
								<Stack spacing={1}>
									<Typography variant="subtitle2">Gastos de viaje ({cashClosing.travelExpenses.length})</Typography>
									<TravelExpensesTable
										travelExpenses={cashClosing.travelExpenses}
										travelExpensesTotal={cashClosing.totals.travelExpenses}
									/>
								</Stack>
							)}

							{cashClosing.confirmation && (
								<Stack spacing={1}>
									<Typography variant="subtitle2">Confirmación</Typography>
									<Paper
										variant="outlined"
										sx={{ p: 2 }}
									>
										<Typography
											variant="body2"
											color="text.secondary"
										>
											{dayjs(cashClosing.confirmation.confirmedAt).format(DATE_TIME_FORMAT)}
											{cashClosing.confirmation.confirmedByName
												? ` · ${cashClosing.confirmation.confirmedByName}`
												: ''}
										</Typography>
										{cashClosing.confirmation.officeNotes && (
											<Typography
												variant="body2"
												sx={{ mt: 1, whiteSpace: 'pre-line' }}
											>
												{cashClosing.confirmation.officeNotes}
											</Typography>
										)}
									</Paper>
								</Stack>
							)}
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
