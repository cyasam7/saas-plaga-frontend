import { useState } from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { Add, AdminPanelSettings, NoteAlt, RemoveCircleOutline } from '@mui/icons-material';
import SyncLockIcon from '@mui/icons-material/SyncLock';
import { DataGrid, GridActionsCellItem, GridColDef } from '@mui/x-data-grid';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import PageContentCard from 'app/shared/components/PageContentCard/PageContentCard';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import SearchField from 'app/shared/components/SearchField/SearchField';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import ChangePasswordDialog from 'app/shared/components/ChangePasswordDialog/ChangePasswordDialog';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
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

	const columns: GridColDef<IAdministratorsResponse[number]>[] = [
		{
			field: 'name',
			headerName: 'Nombre',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ row: administrator }) => (
				<Stack
					direction="row"
					alignItems="center"
					spacing={1.5}
					sx={{ minWidth: 0 }}
				>
					<InitialsAvatar name={administrator.name} />
					<Typography
						variant="body2"
						fontWeight="medium"
						noWrap
					>
						{administrator.name}
					</Typography>
				</Stack>
			)
		},
		{
			field: 'phone',
			headerName: 'Teléfono',
			flex: 1,
			minWidth: 130,
			disableColumnMenu: true,
			renderCell: ({ row }) => (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ fontVariantNumeric: 'tabular-nums' }}
				>
					{row.phoneFormatted}
				</Typography>
			)
		},
		{
			field: 'email',
			headerName: 'Correo',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Typography
					variant="body2"
					color="text.secondary"
					noWrap
				>
					{value}
				</Typography>
			)
		},
		{
			field: 'isActive',
			headerName: 'Estado',
			width: 120,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Chip
					label={value ? 'Activo' : 'Inactivo'}
					color={value ? 'success' : 'default'}
					variant={value ? 'filled' : 'outlined'}
					size="small"
					sx={{ fontWeight: 500 }}
				/>
			)
		},
		{
			field: 'actions',
			headerName: 'Acciones',
			width: 100,
			disableColumnMenu: true,
			type: 'actions',
			getActions: ({ row: administrator }) => [
				<GridActionsCellItem
					key="edit"
					label="Editar"
					icon={<NoteAlt />}
					showInMenu
					onClick={() => handleOpenAdministratorDialog(administrator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => setPasswordUserId(administrator.id)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => handleDeleteAdministrator(administrator)}
				/>
			]
		}
	];

	const isEmpty = !isLoading && administrators.length === 0;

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
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-full">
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
					<PageContentCard
						filters={
							<SearchField
								placeholder="Buscar por nombre, correo o teléfono"
								ariaLabel="Buscar administradores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 } }}
							/>
						}
						footer={
							administrators.length > 0 && (
								<Typography
									variant="caption"
									color="text.secondary"
								>
									{administrators.length} {administrators.length === 1 ? 'administrador' : 'administradores'}
								</Typography>
							)
						}
						sx={{ flex: 1, minHeight: 0 }}
					>
						{isEmpty ? (
							<EmptyState
								icon={AdminPanelSettings}
								title="Sin administradores"
								description={
									search
										? 'No hay administradores que coincidan con la búsqueda.'
										: 'Aún no hay otros administradores. Crea uno con "Nuevo administrador".'
								}
							/>
						) : (
							<DataGrid
								autoHeight
								hideFooter
								rows={administrators}
								loading={isLoading}
								columns={columns}
								density="comfortable"
								disableRowSelectionOnClick
								getRowHeight={() => 'auto'}
								sx={LIST_DATA_GRID_SX}
							/>
						)}
					</PageContentCard>
				</div>
			}
		/>
	);
}

export default Users;
