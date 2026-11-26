import { useEffect } from 'react';
import { Grid } from '@mui/material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import PhoneInputForm from 'app/shared/components/Form/PhoneInputForm/PhoneInputForm';
import { displayToast } from 'app/core/feedback/toast';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { FIELD_EMAIL_VALID, FIELD_REQUIRED } from 'src/app/shared/constants/yupMessages';
import { userKeys } from 'src/app/requests/users/keys';
import { IMyProfileForm } from 'src/app/requests/users/types';
import { useMutationSaveMyProfile } from 'src/app/requests/users/useMutationSaveMyProfile';

const myProfileSchema = yup.object({
	name: yup.string().trim().required(FIELD_REQUIRED),
	email: yup.string().trim().email(FIELD_EMAIL_VALID).required(FIELD_REQUIRED),
	phone: yup.string().required(FIELD_REQUIRED)
});

interface EditProfileDialogProps {
	open: boolean;
	/** `form` de GET /user/me/form: valores iniciales del formulario. */
	profileForm: IMyProfileForm;
	onClose: () => void;
}

function EditProfileDialog({ open, profileForm, onClose }: EditProfileDialogProps) {
	const { updateSignedInUser } = useAuth();
	const { invalidate } = useQueryInvalidator();
	const { mutateAsync: saveMyProfile, isLoading: isSavingProfile } = useMutationSaveMyProfile();

	const formHandler = useForm<IMyProfileForm>({
		resolver: yupResolver(myProfileSchema),
		defaultValues: profileForm
	});

	useEffect(() => {
		if (open) formHandler.reset(profileForm);
	}, [open, profileForm, formHandler]);

	async function handleSaveProfile(editedProfileForm: IMyProfileForm) {
		try {
			await saveMyProfile(editedProfileForm);
		} catch {
			// AxiosFetcher ya muestra el error (p. ej. correo o teléfono en uso); el diálogo queda abierto para corregir.
			return;
		}

		updateSignedInUser({ name: editedProfileForm.name.trim(), email: editedProfileForm.email.trim().toLowerCase() });
		invalidate(userKeys.myProfileForm());
		displayToast({
			message: 'Tu información se actualizó correctamente',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onClose();
	}

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title="Editar información personal"
			subtitle="Tu nombre y los datos con los que te contactan e inicias sesión."
			onSubmit={formHandler.handleSubmit(handleSaveProfile)}
			submitLabel="Guardar cambios"
			isSubmitting={isSavingProfile}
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
						autoComplete="name"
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
						autoComplete="email"
						helperText="Lo usas para iniciar sesión."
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
		</FormDialog>
	);
}

export default EditProfileDialog;
