import React, { useState } from 'react';
import { Button, Step, StepLabel, Stepper } from '@mui/material';
import { useForm } from 'react-hook-form';
import { displayToast } from 'app/core/feedback/toast';
import { yupResolver } from '@hookform/resolvers/yup';
import FormOrder from '../FormOrder/FormOrder';
import { EClientType, IFormCreatePest } from '../FormOrder/FormOrderProps';
import { OrderDialogProps } from './OrderDialogProps';
import { ICreateOrderPayload } from 'src/app/requests/orders/types';
import { useMutationCreateIndividualOrder } from 'src/app/requests/orders/useMutationCreateIndividualOrder';
import { useMutationCreateBusinessOrder } from 'src/app/requests/orders/useMutationCreateBusinessOrder';
import { useMutationAssignOrder } from 'src/app/requests/orders/useMutationAssignOrder';
import { createOrderSchema } from '../FormOrder/schema';
import { defaultValuesOrder } from '../FormOrder/defaultValues';
import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';

const ORDER_STEP_LABELS = ['Cliente', 'Fecha y costo'] as const;

// Fields of the first step, validated before moving on to "Fecha y costo".
const CLIENT_STEP_FIELDS: (keyof IFormCreatePest)[] = [
	'companyBranchId',
	'clientType',
	'businessMode',
	'clientId',
	'clientName',
	'clientPhone',
	'clientAddress',
	'notes'
];

function OrderDialog(props: OrderDialogProps) {
	const { onCancel, onSubmit, open, shouldOpenDialogAssign } = props;

	// Un coordinador crea en su propia sucursal (la pone el API); cualquier otro rol la elige.
	const canSelectCompanyBranch = useAuth().user.role !== 'coordinator';

	const formHandler = useForm<IFormCreatePest>({
		resolver: yupResolver<IFormCreatePest>(createOrderSchema as any),
		defaultValues: defaultValuesOrder,
		context: { canSelectCompanyBranch }
	});
	const [activeStep, setActiveStep] = useState(0);
	const isClientStep = activeStep === 0;
	const { mutateAsync: createIndividualOrder } = useMutationCreateIndividualOrder();
	const { mutateAsync: createBusinessOrder } = useMutationCreateBusinessOrder();
	const { mutateAsync: assignOrder } = useMutationAssignOrder();

	async function handleSubmit(formValues: IFormCreatePest): Promise<void> {
		try {
			const createOrderPayload: ICreateOrderPayload = {
				clientId: formValues.clientId || undefined,
				clientName: formValues.clientName,
				clientPhone: formValues.clientPhone,
				clientAddress: formValues.clientAddress,
				notes: formValues.notes,
				date: formValues.date.utc().toISOString(),
				price: formValues.price,
				companyBranchId: canSelectCompanyBranch ? formValues.companyBranchId : undefined
			};

			let orderIdSaved: { id: string };
			if (formValues.clientType === EClientType.BUSINESS) {
				orderIdSaved = await createBusinessOrder(createOrderPayload);
			} else {
				orderIdSaved = await createIndividualOrder(createOrderPayload);
			}

			// La creación no recibe fumigador: se asigna aparte, con el mismo endpoint que el diálogo de asignar.
			const hasSelectedFumigator = Boolean(formValues.fumigatorId);
			let isAssignFailed = false;
			if (hasSelectedFumigator) {
				try {
					await assignOrder({ orderId: orderIdSaved.id, userId: formValues.fumigatorId });
				} catch (assignError) {
					isAssignFailed = true;
				}
			}

			handleCancel();
			displayToast({
				message: isAssignFailed
					? 'La orden se creó, pero no se pudo asignar al fumigador. Asígnala desde la lista.'
					: 'Se ha guardado correctamente',
				autoHideDuration: 4000,
				variant: isAssignFailed ? 'warning' : 'success',
				anchorOrigin: {
					horizontal: 'right',
					vertical: 'top'
				}
			});
			// Si ya se eligió fumigador, no hace falta abrir el diálogo de asignar.
			await onSubmit?.(orderIdSaved.id, Boolean(shouldOpenDialogAssign) && !hasSelectedFumigator);
		} catch (error) {
			displayToast({
				anchorOrigin: {
					horizontal: 'right',
					vertical: 'top'
				},
				autoHideDuration: 4000,
				message: 'Algo salio mal',
				variant: 'error'
			});
		}
	}

	function handleCancel(): void {
		formHandler.reset(defaultValuesOrder);
		setActiveStep(0);
		onCancel();
	}

	async function handleNextStep(): Promise<void> {
		const isClientStepValid = await formHandler.trigger(CLIENT_STEP_FIELDS);
		if (isClientStepValid) setActiveStep(1);
	}

	const isSubmitting = formHandler.formState.isSubmitting;

	return (
		<FormDialog
			open={open}
			onClose={handleCancel}
			maxWidth="md"
			title="Nueva orden"
			subtitle={isClientStep ? 'Paso 1 de 2: registra el cliente.' : 'Paso 2 de 2: agenda el servicio y su costo.'}
			onSubmit={isClientStep ? () => void handleNextStep() : formHandler.handleSubmit(handleSubmit)}
			submitLabel={isClientStep ? 'Siguiente' : 'Crear orden'}
			isSubmitting={isSubmitting}
			secondaryAction={
				isClientStep ? null : (
					<Button
						onClick={() => setActiveStep(0)}
						disabled={isSubmitting}
					>
						Atrás
					</Button>
				)
			}
		>
			<Stepper
				activeStep={activeStep}
				sx={{ mb: 3 }}
			>
				{ORDER_STEP_LABELS.map((stepLabel) => (
					<Step key={stepLabel}>
						<StepLabel>{stepLabel}</StepLabel>
					</Step>
				))}
			</Stepper>
			<FormOrder
				formHandler={formHandler}
				disabled={isSubmitting}
				canSelectCompanyBranch={canSelectCompanyBranch}
				activeStep={activeStep}
			/>
		</FormDialog>
	);
}

export default OrderDialog;
