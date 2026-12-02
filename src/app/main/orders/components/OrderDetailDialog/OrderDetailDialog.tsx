import {
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	Stack,
	Typography
} from '@mui/material';
import dayjs from 'dayjs';
import { DATE_FORMAT, DATE_TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { formatCurrency } from 'src/app/shared/constants/formatCurrency';
import ChipOrder from '../ChipOrder/ChipOrder';
import { IGetOrderDetailResponse, useQueryGetOrderDetail } from 'src/app/requests/orders/useQueryGetOrderDetail';
import { EPaymentMethod } from 'src/app/requests/orders/types';
import { IOrderDetailDialogProps } from './IOrderDetailDialog';

const PAYMENT_METHOD_LABEL: Record<EPaymentMethod, string> = {
	[EPaymentMethod.CASH]: 'Efectivo',
	[EPaymentMethod.TRANSFER]: 'Transferencia',
	[EPaymentMethod.CARD]: 'Tarjeta',
	[EPaymentMethod.NOT_COLLECTED]: 'No se cobró'
};

/** "Efectivo · $ 1,200", "No se cobró", o `undefined` (el campo no se pinta) si no hay cobro registrado. */
function formatOrderPayment(payment: IGetOrderDetailResponse['payment']): string | undefined {
	if (!payment) return undefined;
	if (payment.method === EPaymentMethod.NOT_COLLECTED) return PAYMENT_METHOD_LABEL[payment.method];
	return `${PAYMENT_METHOD_LABEL[payment.method]} · $ ${formatCurrency(payment.amountCollected)}`;
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
	if (value === undefined || value === null || value === '') return null;
	return (
		<Stack spacing={0.25}>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontWeight: 600 }}
			>
				{label}
			</Typography>
			{typeof value === 'string' || typeof value === 'number' ? (
				<Typography variant="body2">{value}</Typography>
			) : (
				value
			)}
		</Stack>
	);
}

function CatalogChips({ items }: { items?: IGetOrderDetailResponse['pests'][number][] }) {
	if (!items || items.length === 0) return null;
	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
			{items.map((item) => (
				<Chip
					key={item.id}
					label={item.label}
					size="small"
					variant="outlined"
				/>
			))}
		</Box>
	);
}

function OrderDetailDialog(props: IOrderDetailDialogProps) {
	const { id, open, onClose } = props;

	const { data: order, isLoading } = useQueryGetOrderDetail({ orderId: id }, Boolean(id) && open);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="sm"
		>
			<DialogTitle sx={{ pb: 1 }}>
				<Stack
					direction="row"
					alignItems="center"
					justifyContent="space-between"
					spacing={1}
				>
					<Typography
						variant="h6"
						sx={{ fontWeight: 600 }}
					>
						Detalle de la orden
					</Typography>
					{order && <ChipOrder status={order.status} />}
				</Stack>
			</DialogTitle>
			<DialogContent dividers>
				{isLoading && (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
						<CircularProgress size={28} />
					</Box>
				)}
				{order && (
					<Stack spacing={2}>
						<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
							<Field
								label="Folio"
								value={order.folioNumber || 'Sin folio'}
							/>
							<Field
								label="Fumigador"
								value={order.assigned?.name || 'Sin asignar'}
							/>
							<Field
								label="Fecha"
								value={dayjs(order.date).format(DATE_TIME_FORMAT)}
							/>
							<Field
								label="Costo"
								value={`$ ${formatCurrency(order.price)}`}
							/>
							<Field
								label="Cobro"
								value={formatOrderPayment(order.payment)}
							/>
							<Field
								label="Sucursal"
								value={order.companyBranchName}
							/>
						</Box>

						<Divider />

						<Typography
							variant="subtitle2"
							sx={{ fontWeight: 600 }}
						>
							Información del cliente
						</Typography>
						<Stack spacing={0.25}>
							<Typography variant="body2">{order.clientName}</Typography>
							<Typography
								variant="body2"
								color="text.secondary"
							>
								{order.clientAddress}
							</Typography>
							<Typography
								variant="body2"
								color="text.secondary"
							>
								Tel. {order.clientPhone}
							</Typography>
						</Stack>

						{(order.servicesType?.length || order.applicationsType?.length || order.pests?.length) ? (
							<>
								<Divider />
								<Typography
									variant="subtitle2"
									sx={{ fontWeight: 600 }}
								>
									Información del servicio
								</Typography>
								<Field
									label="Tipos de servicio"
									value={<CatalogChips items={order.servicesType} />}
								/>
								<Field
									label="Tipos de aplicación"
									value={<CatalogChips items={order.applicationsType} />}
								/>
								<Field
									label="Plagas atendidas"
									value={<CatalogChips items={order.pests} />}
								/>
							</>
						) : null}

						{order.productsApplied && order.productsApplied.length > 0 && (
							<>
								<Divider />
								<Typography
									variant="subtitle2"
									sx={{ fontWeight: 600 }}
								>
									Productos aplicados
								</Typography>
								<Stack spacing={1}>
									{order.productsApplied.map((product) => (
										<Box key={product.id}>
											<Typography
												variant="body2"
												sx={{ fontWeight: 500 }}
											>
												{product.productName}
											</Typography>
											<Typography
												variant="caption"
												color="text.secondary"
											>
												{product.chemicalName} · Dosis: {product.productDose}
											</Typography>
										</Box>
									))}
								</Stack>
							</>
						)}

						<Divider />
						<Field
							label="¿Tuvo seguimiento?"
							value={order.nextOrder ? `Sí — folio ${order.nextOrder.folioNumber}` : 'No'}
						/>
						{order.nextOrder && (
							<Field
								label="Fecha de seguimiento"
								value={dayjs(order.nextOrder.date).format(DATE_FORMAT)}
							/>
						)}
						<Field
							label="Observaciones"
							value={order.observations}
						/>
					</Stack>
				)}
			</DialogContent>
			<DialogActions sx={{ px: 3, py: 2 }}>
				<Button
					onClick={onClose}
					variant="outlined"
				>
					Cerrar
				</Button>
			</DialogActions>
		</Dialog>
	);
}

export default OrderDetailDialog;
