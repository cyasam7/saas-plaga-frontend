import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import Alert from '@mui/material/Alert';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { FIELD_REQUIRED } from 'src/app/shared/constants/yupMessages';

const schema = z.object({
	email: z.string().email('Coloca un email valido').nonempty(FIELD_REQUIRED),
	password: z.string().min(4, 'Contraseña muy corta, al menos 4 caracteres').nonempty(FIELD_REQUIRED)
});

type FormType = {
	email: string;
	password: string;
};

const defaultValues = {
	email: '',
	password: ''
};

function jwtSignInTab() {
	const { signIn } = useAuth();

	// Se valida al enviar y luego en cada cambio (reValidateMode por defecto): el botón nunca queda bloqueado por un error.
	const { control, formState, handleSubmit, setValue, setError } = useForm<FormType>({
		defaultValues,
		resolver: zodResolver(schema)
	});

	const { isSubmitting, errors } = formState;

	useEffect(() => {
		setValue('email', '');
		setValue('password', '');
	}, [setValue]);

	function onSubmit(formData: FormType) {
		const { email, password } = formData;

		// Se regresa la promesa para que `isSubmitting` cubra la petición y no se envíe dos veces.
		return signIn({
			email,
			password
		})
			.catch((error: AxiosError<{ message?: string }>) => {
				// Error del formulario completo, no de un campo: puede ser el email, la contraseña o la conexión.
				// Se borra solo en el siguiente envío.
				const serverMessage = error.response?.data?.message;
				setError('root.serverError', {
					message: error.response
						? (serverMessage ?? 'No se pudo iniciar sesión. Intenta de nuevo.')
						: 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.'
				});
			});
	}

	return (
		<div className="w-full">
			<form
				name="loginForm"
				noValidate
				className="mt-32 flex w-full flex-col justify-center"
				onSubmit={handleSubmit(onSubmit)}
			>
				<Controller
					name="email"
					control={control}
					render={({ field }) => (
						<TextField
							{...field}
							className="mb-24"
							label="Email"
							autoFocus
							type="email"
							error={!!errors.email}
							helperText={errors?.email?.message}
							variant="outlined"
							required
							fullWidth
						/>
					)}
				/>

				<Controller
					name="password"
					control={control}
					render={({ field }) => (
						<TextField
							{...field}
							className="mb-24"
							label="Password"
							type="password"
							error={!!errors.password}
							helperText={errors?.password?.message}
							variant="outlined"
							required
							fullWidth
						/>
					)}
				/>

				{errors.root?.serverError && (
					<Alert
						severity="error"
						className="mb-16"
					>
						{errors.root.serverError.message}
					</Alert>
				)}

				<Button
					variant="contained"
					color="secondary"
					className="w-full"
					aria-label="Sign in"
					disabled={isSubmitting}
					type="submit"
					size="large"
				>
					INICIAR
				</Button>
			</form>
		</div>
	);
}

export default jwtSignInTab;
