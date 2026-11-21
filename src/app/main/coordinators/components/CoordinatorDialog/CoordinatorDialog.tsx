import { useEffect } from 'react';
import { CircularProgress, Grid, MenuItem, Stack, Typography } from '@mui/material';
import { Lock, Person, StorefrontOutlined } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import FormSection from 'app/shared/components/FormSection/FormSection';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import PhoneInputForm from 'app/shared/components/Form/PhoneInputForm/PhoneInputForm';
import { TextFieldPasswordForm } from 'app/shared/components/Form/TextFieldForm/PasswordInputForm';
import { displayToast } from 'app/core/feedback/toast';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import {
	FIELD_EMAIL_VALID,
	FIELD_PASSWORD_MUST_BE_SAME,
	FIELD_PASSWORD_SHORT,
	FIELD_REQUIRED
} from 'src/app/shared/constants/yupMessages';
import { coordinatorKeys } from 'src/app/requests/coordinators/keys';
import { ICoordinatorForm } from 'src/app/requests/coordinators/types';
import { useQueryGetCoordinatorForm } from 'src/app/requests/coordinators/useQueryGetCoordinatorForm';
import { useMutationSaveCoordinator } from 'src/app/requests/coordinators/useMutationSaveCoordinator';
import { useQueryCompanyBranches } from 'src/app/requests/company-branches/useQueryCompanyBranches';

export interface CoordinatorDialogProps {
	open: boolean;
	/** Vacío = alta de coordinador; con id = edición. */
	coordinatorId: string;
	onClose: () => void;
}

/** El `form` del API más la confirmación de contraseña, que solo existe en pantalla. */
type CoordinatorFormValues = ICoordinatorForm & { confirmPassword?: string };

const EMPTY_FUMIGATOR_FORM: CoordinatorFormValues = {
	name: '',
	email: '',
	phone: '',
	companyBranchId: '',
	password: '',
	confirmPassword: ''
};

/** La contraseña solo se captura al crear: el form recibe `{ isEditing }` como contexto (`$isEditing`). */
const coordinatorSchema = yup.object({
	id: yup.string(),
	name: yup.string().trim().required(FIELD_REQUIRED),
	email: yup.string().trim().email(FIELD_EMAIL_VALID).required(FIELD_REQUIRED),
	phone: yup.string().required(FIELD_REQUIRED),
	companyBranchId: yup.string().required(FIELD_REQUIRED),
	password: yup.string().when('$isEditing', {
		is: true,
		then: (passwordSchema) => passwordSchema.notRequired(),
		otherwise: (passwordSchema) => passwordSchema.required(FIELD_REQUIRED).min(8, FIELD_PASSWORD_SHORT)
	}),
	confirmPassword: yup.string().when('$isEditing', {
		is: true,
		then: (confirmPasswordSchema) => confirmPasswordSchema.notRequired(),
		otherwise: (confirmPasswordSchema) =>
			confirmPasswordSchema.required(FIELD_REQUIRED).oneOf([yup.ref('password')], FIELD_PASSWORD_MUST_BE_SAME)
	})
});

function CoordinatorDialog({ open, coordinatorId, onClose }: CoordinatorDialogProps) {
	const isEditing = Boolean(coordinatorId);
	const { invalidate } = useQueryInvalidator();

	const formHandler = useForm<CoordinatorFormValues>({
		resolver: yupResolver(coordinatorSchema),
		context: { isEditing },
		defaultValues: EMPTY_FUMIGATOR_FORM
	});

	const { data: coordinatorFormResponse, isLoading: isLoadingCoordinatorForm } = useQueryGetCoordinatorForm(
		{ coordinatorId },
		open && isEditing
	);
	const { data: companyBranches = [] } = useQueryCompanyBranches({ search: '' }, open);
	const { mutateAsync: saveCoordinator, isLoading: isSavingCoordinator } = useMutationSaveCoordinator();

	const mainCompanyBranchId = companyBranches.find((companyBranch) => companyBranch.isMain)?.id ?? '';

	useEffect(() => {
		if (!open) return;

		formHandler.reset(
			isEditing && coordinatorFormResponse
				? { ...EMPTY_FUMIGATOR_FORM, ...coordinatorFormResponse.form }
				: // Un coordinador nuevo arranca en la matriz; se puede cambiar antes de guardar.
					{ ...EMPTY_FUMIGATOR_FORM, companyBranchId: mainCompanyBranchId }
		);
	}, [open, isEditing, coordinatorFormResponse, mainCompanyBranchId, formHandler]);

	async function handleSubmit({ confirmPassword: _confirmPassword, password, ...coordinatorForm }: CoordinatorFormValues) {
		try {
			// La contraseña solo se envía al crear; al editar se cambia desde "Cambiar contraseña".
			await saveCoordinator(isEditing ? coordinatorForm : { ...coordinatorForm, password });
		} catch {
			// AxiosFetcher ya muestra el error; el diálogo queda abierto para corregir.
			return;
		}

		invalidate(coordinatorKeys.all);
		displayToast({
			message: isEditing ? 'Coordinador actualizado correctamente' : 'Coordinador creado correctamente',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onClose();
	}

	const isLoadingForm = isEditing && isLoadingCoordinatorForm;

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title={isEditing ? 'Editar coordinador' : 'Nuevo coordinador'}
			subtitle={
				isEditing
					? 'Actualiza los datos de contacto y la sucursal del coordinador.'
					: 'Registra un coordinador con su acceso al panel web.'
			}
			onSubmit={formHandler.handleSubmit(handleSubmit)}
			submitLabel={isEditing ? 'Guardar cambios' : 'Crear coordinador'}
			isSubmitting={isSavingCoordinator}
			isSubmitDisabled={isLoadingForm}
		>
			{isLoadingForm ? (
				<Stack
					alignItems="center"
					justifyContent="center"
					minHeight={280}
				>
					<CircularProgress aria-label="Cargando coordinador" />
				</Stack>
			) : (
				<Stack spacing={2}>
					<FormSection
						icon={<Person />}
						title="Información personal"
						description="Nombre y datos de contacto."
					>
						<Grid
							container
							spacing={2}
						>
							<Grid
								item
								xs={12}
							>
								<TextFieldForm
									name="name"
									control={formHandler.control}
									label="Nombre completo"
									autoComplete="off"
									autoFocus={!isEditing}
									size="small"
									fullWidth
								/>
							</Grid>
							<Grid
								item
								xs={12}
								sm={6}
							>
								<TextFieldForm
									name="email"
									control={formHandler.control}
									label="Correo"
									type="email"
									autoComplete="off"
									size="small"
									fullWidth
								/>
							</Grid>
							<Grid
								item
								xs={12}
								sm={6}
							>
								<PhoneInputForm
									name="phone"
									control={formHandler.control}
									label="Teléfono"
									size="small"
									fullWidth
								/>
							</Grid>
						</Grid>
					</FormSection>

					<FormSection
						icon={<StorefrontOutlined />}
						title="Sucursal"
						description="Sucursal de la empresa a la que pertenece."
					>
						<TextFieldForm
							name="companyBranchId"
							control={formHandler.control}
							label="Sucursal"
							size="small"
							fullWidth
							select
						>
							{companyBranches.map((companyBranch) => (
								<MenuItem
									key={companyBranch.id}
									value={companyBranch.id}
								>
									{companyBranch.name}
								</MenuItem>
							))}
						</TextFieldForm>
					</FormSection>

					{isEditing ? (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Para cambiar la contraseña usa «Cambiar contraseña» en el menú de acciones del coordinador.
						</Typography>
					) : (
						<FormSection
							icon={<Lock />}
							title="Acceso"
							description="Contraseña para iniciar sesión en el panel. Mínimo 8 caracteres."
						>
							<Grid
								container
								spacing={2}
							>
								<Grid
									item
									xs={12}
									sm={6}
								>
									<TextFieldPasswordForm
										name="password"
										control={formHandler.control}
										label="Contraseña"
										autoComplete="new-password"
										size="small"
										fullWidth
									/>
								</Grid>
								<Grid
									item
									xs={12}
									sm={6}
								>
									<TextFieldPasswordForm
										name="confirmPassword"
										control={formHandler.control}
										label="Confirmar contraseña"
										autoComplete="new-password"
										size="small"
										fullWidth
									/>
								</Grid>
							</Grid>
						</FormSection>
					)}
				</Stack>
			)}
		</FormDialog>
	);
}

export default CoordinatorDialog;
