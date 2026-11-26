import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import CardContent from '@mui/material/CardContent';
import LoginInformation from 'app/shared/components/LoginInformation/LoginInformation';
import JwtLoginTab from './tabs/JwtSignInTab';

function SignInPage() {
	return (
		<div className="flex min-w-0 flex-1 flex-col items-center sm:flex-row sm:justify-center md:items-start md:justify-start">
			<Paper className="h-full w-full px-16 py-8 ltr:border-r-1 rtl:border-l-1 sm:h-auto sm:w-auto sm:rounded-2xl sm:p-48 sm:shadow md:flex md:h-full md:w-1/2 md:items-center md:justify-end md:rounded-none md:p-64 md:shadow-none">
				<CardContent className="mx-auto w-full max-w-320 sm:mx-0 sm:w-384">
					<img
						className="w-48"
						src="assets/images/logo/logo.svg"
						alt="Fumigation Hub"
					/>

					<Typography
						component="h1"
						className="mt-32 text-4xl font-extrabold leading-tight tracking-tight"
					>
						Iniciar sesión
					</Typography>

					<JwtLoginTab />

				</CardContent>
			</Paper>

			<LoginInformation />
		</div>
	);
}

export default SignInPage;
