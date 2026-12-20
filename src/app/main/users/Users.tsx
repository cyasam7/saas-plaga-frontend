import { useState } from 'react';
import { Button } from '@mui/material';
import { Add } from '@mui/icons-material';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import SearchField from 'app/shared/components/SearchField/SearchField';
import ChangePasswordDialog from 'app/shared/components/ChangePasswordDialog/ChangePasswordDialog';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import useDebounce from 'src/app/shared/hooks/useDebounce';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { administratorKeys } from 'src/app/requests/administrators/keys';
import {
	IAdministratorsResponse,
	useQueryAdministrators
} from 'src/app/requests/administrators/useQueryAdministrators';
import { useMutationDeleteAdministrator } from 'src/app/requests/administrators/useMutationDeleteAdministrator';

import AdministratorDialog from './components/AdministratorDialog/AdministratorDialog';
import AdministratorsTable from './components/AdministratorsTable/AdministratorsTable';

const ADMINISTRATOR_FILTER_KEYS = ['search'] as const;
const SEARCH_DEBOUNCE_MS = 400;

function Users() {
	const { openDialog } = useGlobalDialog();
	const { invalidate } = useQueryInvalidator();
	const { filters, setFilters } = useFilterParams(ADMINISTRATOR_FILTER_KEYS);
	const [isAdministratorDialogOpen, setIsAdministratorDialogOpen] = useState(false);
	// Vacío = alta de administrador; con id = edición.
	const [editingAdministratorId, setEditingAdministratorId] = useState('');
	// El id del administrador es el de su usuario (`PATCH /user/change-password/:id`).
	const [passwordUserId, setPasswordUserId] = useState('');

	const { debounceValue: debouncedSearch } = useDebounce(filters.search, SEARCH_DEBOUNCE_MS);
	const search = (debouncedSearch ?? filters.search).trim();

	const { data: administrators = [], isLoading } = useQueryAdministrators({ search });
	const { mutateAsync: deleteAdministrator } = useMutationDeleteAdministrator();

	function handleOpenAdministratorDialog(administratorId: string) {
		setEditingAdministratorId(administratorId);
		setIsAdministratorDialogOpen(true);
	}

	function handleCloseAdministratorDialog() {
		setIsAdministratorDialogOpen(false);
		setEditingAdministratorId('');
	}

	function handleDeleteAdministrator(administrator: IAdministratorsResponse[number]) {
		openDialog({
			title: 'Eliminar administrador',
			text: `¿Seguro que deseas eliminar a ${administrator.name}? Esta acción no se puede deshacer.`,
			onAccept: async () => {
				await deleteAdministrator({ administratorId: administrator.id });
				invalidate(administratorKeys.lists());
				displayToast({
					message: 'Administrador eliminado correctamente',
					anchorOrigin: { horizontal: 'right', vertical: 'top' },
					variant: 'success'
				});
			}
		});
	}

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Administradores"
					subtitle="Gestiona los administradores de tu organización"
					actions={
						<Button
							variant="contained"
							color="primary"
							size="large"
							startIcon={<Add />}
							onClick={() => handleOpenAdministratorDialog('')}
							sx={{ fontWeight: 600 }}
						>
							Nuevo administrador
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
					<AdministratorDialog
						open={isAdministratorDialogOpen}
						administratorId={editingAdministratorId}
						onClose={handleCloseAdministratorDialog}
					/>
					<ChangePasswordDialog
						open={Boolean(passwordUserId)}
						userId={passwordUserId}
						onClose={() => setPasswordUserId('')}
					/>
					<AdministratorsTable
						filters={
							<SearchField
								placeholder="Buscar por nombre, correo o teléfono"
								ariaLabel="Buscar administradores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 }, mb: 2 }}
							/>
						}
						administrators={administrators}
						isLoading={isLoading}
						hasSearch={Boolean(search)}
						onEditAdministrator={handleOpenAdministratorDialog}
						onChangePassword={setPasswordUserId}
						onDeleteAdministrator={handleDeleteAdministrator}
					/>
				</div>
			}
		/>
	);
}

export default Users;
