import { useState } from 'react';
import { Box, Button, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { Edit, Lock, Person } from '@mui/icons-material';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import FormSection from 'app/shared/components/FormSection/FormSection';
import { useQueryGetMyProfileForm } from 'src/app/requests/users/useQueryGetMyProfileForm';

import EditProfileDialog from './components/EditProfileDialog/EditProfileDialog';
import ChangePasswordDialog from './components/ChangePasswordDialog/ChangePasswordDialog';

function ProfilePage() {
	const { data: myProfileResponse, isLoading: isLoadingProfile } = useQueryGetMyProfileForm();
	const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
	const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

	const profileForm = myProfileResponse?.form;
	const profileFields = profileForm
		? [
				{ label: 'Nombre completo', value: profileForm.name },
				{ label: 'Correo', value: profileForm.email },
				{ label: 'Teléfono', value: profileForm.phone }
			]
		: [];

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Mi perfil"
					subtitle="Tu información personal y la seguridad de tu cuenta."
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full">
					<Stack
						spacing={3}
						sx={{ maxWidth: 720 }}
					>
						<FormSection
							icon={<Person />}
							title="Información personal"
							description="Tu nombre y los datos con los que te contactan e inicias sesión."
						>
							{isLoadingProfile || !profileForm ? (
								<Stack
									alignItems="center"
									py={3}
								>
									<CircularProgress
										size={28}
										aria-label="Cargando perfil"
									/>
								</Stack>
							) : (
								<>
									<Stack divider={<Divider flexItem />}>
										{profileFields.map((profileField) => (
											<Stack
												key={profileField.label}
												direction={{ xs: 'column', sm: 'row' }}
												spacing={{ xs: 0.25, sm: 2 }}
												py={1.25}
											>
												<Typography
													variant="body2"
													color="text.secondary"
													sx={{ width: { sm: 160 }, flexShrink: 0 }}
												>
													{profileField.label}
												</Typography>
												<Typography
													variant="body2"
													fontWeight={500}
													sx={{ wordBreak: 'break-word' }}
												>
													{profileField.value}
												</Typography>
											</Stack>
										))}
									</Stack>
									<Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
										<Button
											variant="outlined"
											startIcon={<Edit />}
											onClick={() => setIsEditProfileOpen(true)}
										>
											Editar información
										</Button>
									</Box>
								</>
							)}
						</FormSection>

						<FormSection
							icon={<Lock />}
							title="Seguridad"
							description="La contraseña con la que inicias sesión en el panel."
						>
							<Stack
								direction={{ xs: 'column', sm: 'row' }}
								alignItems={{ xs: 'flex-start', sm: 'center' }}
								justifyContent="space-between"
								spacing={2}
							>
								<Typography
									variant="body2"
									color="text.secondary"
								>
									Al cambiarla se cerrará tu sesión en los demás dispositivos.
								</Typography>
								<Button
									variant="outlined"
									startIcon={<Lock />}
									onClick={() => setIsChangePasswordOpen(true)}
									sx={{ flexShrink: 0 }}
								>
									Cambiar contraseña
								</Button>
							</Stack>
						</FormSection>
					</Stack>

					{profileForm && (
						<EditProfileDialog
							open={isEditProfileOpen}
							profileForm={profileForm}
							onClose={() => setIsEditProfileOpen(false)}
						/>
					)}
					<ChangePasswordDialog
						open={isChangePasswordOpen}
						onClose={() => setIsChangePasswordOpen(false)}
					/>
				</div>
			}
		/>
	);
}

export default ProfilePage;
