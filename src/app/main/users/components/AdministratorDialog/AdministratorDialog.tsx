import { useEffect } from 'react';
import { CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Lock, Person } from '@mui/icons-material';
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
import { administratorKeys } from 'src/app/requests/administrators/keys';
import { IAdministratorForm } from 'src/app/requests/administrators/types';
import { useQueryGetAdministratorForm } from 'src/app/requests/administrators/useQueryGetAdministratorForm';
import { useMutationSaveAdministrator } from 'src/app/requests/administrators/useMutationSaveAdministrator';

export interface AdministratorDialogProps {
	open: boolean;
	/** Vacío = alta de administrador; con id (del usuario) = edición. */
	administratorId: string;
	onClose: () => void;
}

/** El `form` del API más la confirmación de contraseña, que solo existe en pantalla. */
type AdministratorFormValues = IAdministratorForm & { confirmPassword?: string };

const EMPTY_ADMINISTRATOR_FORM: AdministratorFormValues = {
	name: '',
	email: '',
	phone: '',
	password: '',
	confirmPassword: ''
};

/** La contraseña solo se captura al crear: el form recibe `{ isEditing }` como contexto (`$isEditing`). */
const administratorSchema = yup.object({
	id: yup.string(),
	name: yup.string().trim().required(FIELD_REQUIRED),
	email: yup.string().trim().email(FIELD_EMAIL_VALID).required(FIELD_REQUIRED),
	phone: yup.string().required(FIELD_REQUIRED),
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

function AdministratorDialog({ open, administratorId, onClose }: AdministratorDialogProps) {
	const { invalidate } = useQueryInvalidator();
	const isEditing = Boolean(administratorId);

	const formHandler = useForm<AdministratorFormValues>({
		resolver: yupResolver(administratorSchema),
		context: { isEditing },
		defaultValues: EMPTY_ADMINISTRATOR_FORM
	});

	const { data: administratorFormResponse, isLoading: isLoadingAdministratorForm } = useQueryGetAdministratorForm(
		{ administratorId },
		open && isEditing
	);
	const { mutateAsync: saveAdministrator, isLoading: isSavingAdministrator } = useMutationSaveAdministrator();

	useEffect(() => {
		if (!open) return;

		formHandler.reset(
			isEditing && administratorFormResponse
				? { ...EMPTY_ADMINISTRATOR_FORM, ...administratorFormResponse.form }
				: EMPTY_ADMINISTRATOR_FORM
		);
	}, [open, isEditing, administratorFormResponse, formHandler]);

	async function handleSubmit({
		confirmPassword: _confirmPassword,
		password,
		...administratorForm
	}: AdministratorFormValues) {
		try {
			// La contraseña solo se envía al crear; al editar se cambia desde "Cambiar contraseña".
			await saveAdministrator(isEditing ? administratorForm : { ...administratorForm, password });
		} catch {
			// AxiosFetcher ya muestra el error; el diálogo queda abierto para corregir.
			return;
		}

		invalidate(administratorKeys.all);
		displayToast({
			message: isEditing ? 'Administrador actualizado correctamente' : 'Administrador creado correctamente',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onClose();
	}

	const isLoadingForm = isEditing && isLoadingAdministratorForm;

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title={isEditing ? 'Editar administrador' : 'Nuevo administrador'}
			subtitle={
				isEditing
					? 'Actualiza los datos de contacto del administrador.'
					: 'Registra un administrador con acceso completo al panel web.'
			}
			onSubmit={formHandler.handleSubmit(handleSubmit)}
			submitLabel={isEditing ? 'Guardar cambios' : 'Crear administrador'}
			isSubmitting={isSavingAdministrator}
			isSubmitDisabled={isLoadingForm}
		>
			{isLoadingForm ? (
				<Stack
					alignItems="center"
					justifyContent="center"
					minHeight={280}
				>
					<CircularProgress aria-label="Cargando administrador" />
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

					{isEditing ? (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Para cambiar la contraseña usa «Cambiar contraseña» en el menú de acciones del administrador.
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

export default AdministratorDialog;
