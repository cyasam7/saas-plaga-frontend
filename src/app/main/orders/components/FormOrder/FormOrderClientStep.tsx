import { Box, Fade, Grid } from '@mui/material';
import { Business, ContactMail, Groups, Person } from '@mui/icons-material';
import { UseFormReturn } from 'react-hook-form';
import FormSection from 'app/shared/components/FormSection/FormSection';
import { EClientType, IFormCreatePest } from './FormOrderProps';
import FormOrderIndividual from './FormOrderIndividual';
import FormOrderBusiness from './FormOrderBusiness';
import FormOrderCompanyBranch from './FormOrderCompanyBranch';
import SelectableCard from './SelectableCard';
import { defaultValuesOrder } from './defaultValues';

interface FormOrderClientStepProps {
	formHandler: UseFormReturn<IFormCreatePest>;
	disabled?: boolean;
	/** Solo un admin elige la sucursal; la de un coordinador la pone el API. */
	canSelectCompanyBranch?: boolean;
}

const clientTypeOptions = [
	{
		value: EClientType.BUSINESS,
		icon: <Business sx={{ fontSize: 32 }} />,
		label: 'Empresas',
		description: 'Cliente corporativo (B2B)',
		ariaLabel: 'Empresas (B2B)'
	},
	{
		value: EClientType.INDIVIDUAL,
		icon: <Person sx={{ fontSize: 32 }} />,
		label: 'Residencial',
		description: 'Cliente particular',
		ariaLabel: 'Residencial'
	}
] as const;

/** Paso 1 de la orden: sucursal (solo admin), tipo de cliente y datos del cliente. */
function FormOrderClientStep(props: FormOrderClientStepProps) {
	const { formHandler, disabled, canSelectCompanyBranch } = props;

	const clientType = formHandler.watch('clientType');

	function handleClientTypeChange(selectedClientType: EClientType) {
		formHandler.reset({
			...defaultValuesOrder,
			// La fecha, el costo y el fumigador (paso 2) no dependen del tipo de cliente.
			date: formHandler.getValues('date'),
			price: formHandler.getValues('price'),
			fumigatorId: formHandler.getValues('fumigatorId'),
			clientType: selectedClientType,
			// La sucursal no depende del tipo de cliente.
			companyBranchId: formHandler.getValues('companyBranchId')
		});
	}

	return (
		<Grid
			container
			spacing={2.5}
		>
			{canSelectCompanyBranch ? (
				<Grid
					item
					xs={12}
				>
					<FormOrderCompanyBranch
						formHandler={formHandler}
						disabled={disabled}
					/>
				</Grid>
			) : null}
			<Grid
				item
				xs={12}
			>
				<FormSection
					icon={<Groups fontSize="small" />}
					title="Tipo de cliente"
					description="¿Para quién es esta orden de servicio?"
				>
					<Box
						role="radiogroup"
						aria-label="Tipo de cliente"
						sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}
					>
						{clientTypeOptions.map((option) => (
							<SelectableCard
								key={option.value}
								icon={option.icon}
								label={option.label}
								description={option.description}
								ariaLabel={option.ariaLabel}
								selected={clientType === option.value}
								disabled={disabled}
								onSelect={() => handleClientTypeChange(option.value)}
							/>
						))}
					</Box>
				</FormSection>
			</Grid>

			<Grid
				item
				xs={12}
			>
				<FormSection
					icon={<ContactMail fontSize="small" />}
					title="Datos del cliente"
					description="Información de contacto y ubicación del servicio."
				>
					<Fade
						in
						key={clientType}
					>
						<Box>
							{clientType === EClientType.BUSINESS ? (
								<FormOrderBusiness
									formHandler={formHandler}
									disabled={disabled}
								/>
							) : (
								<FormOrderIndividual
									formHandler={formHandler}
									disabled={disabled}
								/>
							)}
						</Box>
					</Fade>
				</FormSection>
			</Grid>
		</Grid>
	);
}

export default FormOrderClientStep;
