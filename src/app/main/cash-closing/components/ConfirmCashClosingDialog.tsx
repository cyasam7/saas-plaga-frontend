import { useEffect } from 'react';
import { Stack, Typography } from '@mui/material';
import { AccountBalanceWalletOutlined, ReceiptLongOutlined } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import FormSection from 'app/shared/components/FormSection/FormSection';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import { displayToast } from 'app/core/feedback/toast';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { FIELD_REQUIRED } from 'src/app/shared/constants/yupMessages';
import { cashClosingKeys } from 'src/app/requests/cash-closing/keys';
import { IGetCashClosingDetailResponse } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';
import { useMutationConfirmCashClosing } from 'src/app/requests/cash-closing/useMutationConfirmCashClosing';

import SummaryRow from './SummaryRow';
import { formatCashAmount } from '../utils';

export interface ConfirmCashClosingDialogProps {
	open: boolean;
	cashClosing: IGetCashClosingDetailResponse;
	onClose: () => void;
	onConfirmed: () => void;
}

interface IConfirmCashClosingForm {
	/** Texto del input: vacío mientras no se escribe. */
	receivedCashAmount: string;
	officeNotes: string;
}

const confirmCashClosingSchema = yup.object({
	receivedCashAmount: yup
		.string()
		.required(FIELD_REQUIRED)
		.matches(/^\d+$/, 'Escribe una cantidad en pesos, sin decimales'),
	officeNotes: yup.string().max(500, 'Máximo 500 caracteres')
});

function ConfirmCashClosingDialog({ open, cashClosing, onClose, onConfirmed }: ConfirmCashClosingDialogProps) {
	const { invalidate } = useQueryInvalidator();
	const { mutateAsync: confirmCashClosing, isLoading: isConfirming } = useMutationConfirmCashClosing();

	const formHandler = useForm<IConfirmCashClosingForm>({
		resolver: yupResolver(confirmCashClosingSchema),
		defaultValues: { receivedCashAmount: '', officeNotes: '' }
	});

	// Lo que el técnico debía entregar: efectivo cobrado menos sus gastos de viaje.
	const expectedCashAmount = cashClosing.collectedCashAmount - cashClosing.expensesAmount;

	useEffect(() => {
		// Se propone lo que el técnico dice que entrega: lo normal es que coincida y solo se confirma.
		if (open) {
			formHandler.reset({ receivedCashAmount: String(cashClosing.declaredCashAmount), officeNotes: '' });
		}
	}, [open, cashClosing.declaredCashAmount, formHandler]);

	const receivedCashText = formHandler.watch('receivedCashAmount');
	const hasReceivedCash = /^\d+$/.test(receivedCashText);
	const differenceAgainstExpected = hasReceivedCash
		? Number(receivedCashText) - expectedCashAmount
		: 0;

	async function handleConfirm(confirmForm: IConfirmCashClosingForm): Promise<void> {
		try {
			await confirmCashClosing({
				cashClosingId: cashClosing.id,
				receivedCashAmount: Number(confirmForm.receivedCashAmount),
				officeNotes: confirmForm.officeNotes.trim() || undefined
			});
		} catch {
			// AxiosFetcher ya muestra el error; el diálogo queda abierto.
			return;
		}

		invalidate(cashClosingKeys.all);
		displayToast({
			message: 'Corte confirmado',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onConfirmed();
	}

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title="Confirmar corte"
			subtitle={`${cashClosing.fumigatorName} · ${cashClosing.collectedOrders.length} órdenes cobradas`}
			onSubmit={formHandler.handleSubmit(handleConfirm)}
			submitLabel="Confirmar recepción"
			isSubmitting={isConfirming}
		>
			<Stack spacing={2}>
				<FormSection
					icon={<ReceiptLongOutlined />}
					title="Resumen"
					description="Lo que el técnico registró en sus órdenes y lo que dice entregar."
				>
					<Stack spacing={0.75}>
						<SummaryRow
							label="Efectivo cobrado"
							value={formatCashAmount(cashClosing.collectedCashAmount)}
						/>
						{cashClosing.expensesAmount > 0 && (
							<SummaryRow
								label={`Gastos de viaje (${cashClosing.travelExpenses.length})`}
								value={formatCashAmount(-cashClosing.expensesAmount)}
								valueColor="error.main"
							/>
						)}
						<SummaryRow
							label={expectedCashAmount < 0 ? 'La oficina le debe' : 'Efectivo a entregar'}
							value={formatCashAmount(Math.abs(expectedCashAmount))}
						/>
						<SummaryRow
							label="Declarado por el técnico"
							value={formatCashAmount(cashClosing.declaredCashAmount)}
						/>
						<SummaryRow
							label="Transferencia / tarjeta"
							value={formatCashAmount(cashClosing.totals.transfer + cashClosing.totals.card)}
						/>
					</Stack>
				</FormSection>

				<FormSection
					icon={<AccountBalanceWalletOutlined />}
					title="Recepción"
					description="El efectivo que contaste al recibirlo."
				>
					<Stack spacing={2}>
						<TextFieldForm
							name="receivedCashAmount"
							control={formHandler.control}
							label="Efectivo recibido"
							inputMode="numeric"
							autoComplete="off"
							autoFocus
							size="small"
							fullWidth
						/>
						{hasReceivedCash && differenceAgainstExpected !== 0 && (
							<Typography
								variant="body2"
								color={differenceAgainstExpected < 0 ? 'error.main' : 'warning.dark'}
							>
								Diferencia contra lo esperado: {formatCashAmount(differenceAgainstExpected)}
							</Typography>
						)}
						<TextFieldForm
							name="officeNotes"
							control={formHandler.control}
							label="Notas (opcional)"
							placeholder="Ej. faltante de $50, se descuenta en nómina"
							multiline
							minRows={2}
							size="small"
							fullWidth
						/>
					</Stack>
				</FormSection>
			</Stack>
		</FormDialog>
	);
}

export default ConfirmCashClosingDialog;
