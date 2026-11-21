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
import { fumigatorKeys } from 'src/app/requests/fumigators/keys';
import { IFumigatorForm } from 'src/app/requests/fumigators/types';
import { useQueryGetFumigatorForm } from 'src/app/requests/fumigators/useQueryGetFumigatorForm';
import { useMutationSaveFumigator } from 'src/app/requests/fumigators/useMutationSaveFumigator';
import { useQueryCompanyBranches } from 'src/app/requests/company-branches/useQueryCompanyBranches';

export interface FumigatorDialogProps {
	open: boolean;
	/** Vacío = alta de fumigador; con id = edición. */
	fumigatorId: string;
	onClose: () => void;
}

/** El `form` del API más la confirmación de contraseña, que solo existe en pantalla. */
type FumigatorFormValues = IFumigatorForm & { confirmPassword?: string };

const EMPTY_FUMIGATOR_FORM: FumigatorFormValues = {
	name: '',
	email: '',
	phone: '',
	companyBranchId: '',
	password: '',
	confirmPassword: ''
};

/** La contraseña solo se captura al crear: el form recibe `{ isEditing }` como contexto (`$isEditing`). */
const fumigatorSchema = yup.object({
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

function FumigatorDialog({ open, fumigatorId, onClose }: FumigatorDialogProps) {
	const isEditing = Boolean(fumigatorId);
	const { invalidate } = useQueryInvalidator();

	const formHandler = useForm<FumigatorFormValues>({
		resolver: yupResolver(fumigatorSchema),
		context: { isEditing },
		defaultValues: EMPTY_FUMIGATOR_FORM
	});

	const { data: fumigatorFormResponse, isLoading: isLoadingFumigatorForm } = useQueryGetFumigatorForm(
		{ fumigatorId },
		open && isEditing
	);
	const { data: companyBranches = [] } = useQueryCompanyBranches({ search: '' }, open);
	const { mutateAsync: saveFumigator, isLoading: isSavingFumigator } = useMutationSaveFumigator();

	const mainCompanyBranchId = companyBranches.find((companyBranch) => companyBranch.isMain)?.id ?? '';

	useEffect(() => {
		if (!open) return;

		formHandler.reset(
			isEditing && fumigatorFormResponse
				? { ...EMPTY_FUMIGATOR_FORM, ...fumigatorFormResponse.form }
				: // Un fumigador nuevo arranca en la matriz; se puede cambiar antes de guardar.
					{ ...EMPTY_FUMIGATOR_FORM, companyBranchId: mainCompanyBranchId }
		);
	}, [open, isEditing, fumigatorFormResponse, mainCompanyBranchId, formHandler]);

	async function handleSubmit({ confirmPassword: _confirmPassword, password, ...fumigatorForm }: FumigatorFormValues) {
		try {
			// La contraseña solo se envía al crear; al editar se cambia desde "Cambiar contraseña".
			await saveFumigator(isEditing ? fumigatorForm : { ...fumigatorForm, password });
		} catch {
			// AxiosFetcher ya muestra el error; el diálogo queda abierto para corregir.
			return;
		}

		invalidate(fumigatorKeys.all);
		displayToast({
			message: isEditing ? 'Fumigador actualizado correctamente' : 'Fumigador creado correctamente',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onClose();
	}

	const isLoadingForm = isEditing && isLoadingFumigatorForm;

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title={isEditing ? 'Editar fumigador' : 'Nuevo fumigador'}
			subtitle={
				isEditing
					? 'Actualiza los datos de contacto y la sucursal del fumigador.'
					: 'Registra un fumigador con su acceso a la app móvil.'
			}
			onSubmit={formHandler.handleSubmit(handleSubmit)}
			submitLabel={isEditing ? 'Guardar cambios' : 'Crear fumigador'}
			isSubmitting={isSavingFumigator}
			isSubmitDisabled={isLoadingForm}
		>
			{isLoadingForm ? (
				<Stack
					alignItems="center"
					justifyContent="center"
					minHeight={280}
				>
					<CircularProgress aria-label="Cargando fumigador" />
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
							Para cambiar la contraseña usa «Cambiar contraseña» en el menú de acciones del fumigador.
						</Typography>
					) : (
						<FormSection
							icon={<Lock />}
							title="Acceso"
							description="Contraseña para iniciar sesión en la app. Mínimo 8 caracteres."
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

export default FumigatorDialog;
