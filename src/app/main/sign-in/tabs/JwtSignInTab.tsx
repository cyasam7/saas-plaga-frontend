import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { Visibility, VisibilityOff } from '@mui/icons-material';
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
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);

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
							label="Correo electrónico"
							autoFocus
							type="email"
							autoComplete="email"
							// Primary (#094a43) en lugar del teal secondary: la etiqueta enfocada alcanza 4.5:1 de contraste.
							color="primary"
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
							label="Contraseña"
							type={isPasswordVisible ? 'text' : 'password'}
							autoComplete="current-password"
							color="primary"
							InputProps={{
								endAdornment: (
									<InputAdornment position="end">
										<IconButton
											aria-label={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
											onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
											edge="end"
										>
											{isPasswordVisible ? <VisibilityOff /> : <Visibility />}
										</IconButton>
									</InputAdornment>
								)
							}}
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
					// Primary como "Nueva orden": texto blanco con contraste alto (el teal secondary queda en 3.7:1).
					color="primary"
					className="w-full"
					disabled={isSubmitting}
					type="submit"
					size="large"
					startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : undefined}
					sx={{ minHeight: 48, fontWeight: 600 }}
				>
					{isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
				</Button>
			</form>
		</div>
	);
}

export default jwtSignInTab;
