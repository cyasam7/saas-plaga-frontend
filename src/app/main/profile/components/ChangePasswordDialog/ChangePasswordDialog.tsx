import { useEffect } from 'react';
import { Stack } from '@mui/material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import { TextFieldPasswordForm } from 'app/shared/components/Form/TextFieldForm/PasswordInputForm';
import { displayToast } from 'app/core/feedback/toast';
import {
	FIELD_PASSWORD_MUST_BE_SAME,
	FIELD_PASSWORD_SHORT,
	FIELD_REQUIRED
} from 'src/app/shared/constants/yupMessages';
import { IChangeMyPasswordPayload, useMutationChangeMyPassword } from 'src/app/requests/users/useMutationChangeMyPassword';

/** El cuerpo del API más la confirmación, que solo existe en pantalla. */
type ChangePasswordFormValues = IChangeMyPasswordPayload & { confirmNewPassword: string };

const EMPTY_CHANGE_PASSWORD_FORM: ChangePasswordFormValues = {
	currentPassword: '',
	newPassword: '',
	confirmNewPassword: ''
};

const changePasswordSchema = yup.object({
	currentPassword: yup.string().required(FIELD_REQUIRED),
	newPassword: yup
		.string()
		.required(FIELD_REQUIRED)
		.min(8, FIELD_PASSWORD_SHORT)
		.notOneOf([yup.ref('currentPassword')], 'La nueva contraseña debe ser distinta de la actual'),
	confirmNewPassword: yup
		.string()
		.required(FIELD_REQUIRED)
		.oneOf([yup.ref('newPassword')], FIELD_PASSWORD_MUST_BE_SAME)
});

interface ChangePasswordDialogProps {
	open: boolean;
	onClose: () => void;
}

function ChangePasswordDialog({ open, onClose }: ChangePasswordDialogProps) {
	const { mutateAsync: changeMyPassword, isLoading: isChangingPassword } = useMutationChangeMyPassword();

	const formHandler = useForm<ChangePasswordFormValues>({
		resolver: yupResolver(changePasswordSchema),
		defaultValues: EMPTY_CHANGE_PASSWORD_FORM
	});

	// Las contraseñas nunca se quedan escritas entre una apertura y otra.
	useEffect(() => {
		if (open) formHandler.reset(EMPTY_CHANGE_PASSWORD_FORM);
	}, [open, formHandler]);

	async function handleChangePassword({ currentPassword, newPassword }: ChangePasswordFormValues) {
		try {
			await changeMyPassword({ currentPassword, newPassword });
		} catch {
			// AxiosFetcher ya muestra el error (p. ej. contraseña actual incorrecta); el diálogo queda abierto.
			return;
		}

		displayToast({
			message: 'Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
		onClose();
	}

	return (
		<FormDialog
			open={open}
			onClose={onClose}
			title="Cambiar contraseña"
			subtitle="Mínimo 8 caracteres. Se cerrará tu sesión en los demás dispositivos."
			onSubmit={formHandler.handleSubmit(handleChangePassword)}
			submitLabel="Cambiar contraseña"
			isSubmitting={isChangingPassword}
			maxWidth="xs"
		>
			<Stack spacing={2}>
				<TextFieldPasswordForm
					name="currentPassword"
					control={formHandler.control}
					label="Contraseña actual"
					autoComplete="current-password"
					autoFocus
					size="small"
					fullWidth
				/>
				<TextFieldPasswordForm
					name="newPassword"
					control={formHandler.control}
					label="Nueva contraseña"
					autoComplete="new-password"
					size="small"
					fullWidth
				/>
				<TextFieldPasswordForm
					name="confirmNewPassword"
					control={formHandler.control}
					label="Confirmar nueva contraseña"
					autoComplete="new-password"
					size="small"
					fullWidth
				/>
			</Stack>
		</FormDialog>
	);
}

export default ChangePasswordDialog;
