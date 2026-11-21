import { useState } from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { Add, NoteAlt, RemoveCircleOutline, SupervisorAccount } from '@mui/icons-material';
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
import { coordinatorKeys } from 'src/app/requests/coordinators/keys';
import { ICoordinatorsResponse, useQueryCoordinators } from 'src/app/requests/coordinators/useQueryCoordinators';
import { useMutationDeleteCoordinator } from 'src/app/requests/coordinators/useMutationDeleteCoordinator';

import CoordinatorDialog from './components/CoordinatorDialog/CoordinatorDialog';

const FUMIGATOR_FILTER_KEYS = ['search'] as const;
const SEARCH_DEBOUNCE_MS = 400;

function Coordinators() {
	const { openDialog } = useGlobalDialog();
	const { invalidate } = useQueryInvalidator();
	const { filters, setFilters } = useFilterParams(FUMIGATOR_FILTER_KEYS);
	const [isCoordinatorDialogOpen, setIsCoordinatorDialogOpen] = useState(false);
	// Vacío = alta de coordinador; con id = edición.
	const [editingCoordinatorId, setEditingCoordinatorId] = useState('');
	// El cambio de contraseña es del usuario del coordinador (`PATCH /user/change-password/:id`).
	const [passwordUserId, setPasswordUserId] = useState('');

	// La búsqueda espera a que se deje de escribir para no pedir al API en cada tecla.
	const { debounceValue: debouncedSearch } = useDebounce(filters.search, SEARCH_DEBOUNCE_MS);
	const search = (debouncedSearch ?? filters.search).trim();

	const { data: coordinators = [], isLoading } = useQueryCoordinators({ search });
	const { mutateAsync: deleteCoordinator } = useMutationDeleteCoordinator();

	function handleOpenCoordinatorDialog(coordinatorId: string) {
		setEditingCoordinatorId(coordinatorId);
		setIsCoordinatorDialogOpen(true);
	}

	function handleCloseCoordinatorDialog() {
		setIsCoordinatorDialogOpen(false);
		setEditingCoordinatorId('');
	}

	function handleDeleteCoordinator(coordinator: ICoordinatorsResponse[number]) {
		openDialog({
			title: 'Eliminar coordinador',
			text: `¿Seguro que deseas eliminar a ${coordinator.name}? También se eliminará su usuario. Esta acción no se puede deshacer.`,
			onAccept: async () => {
				await deleteCoordinator({ coordinatorId: coordinator.id });
				invalidate(coordinatorKeys.lists());
				displayToast({
					message: 'Coordinador eliminado correctamente',
					anchorOrigin: { horizontal: 'right', vertical: 'top' },
					variant: 'success'
				});
			}
		});
	}

	const columns: GridColDef<ICoordinatorsResponse[number]>[] = [
		{
			field: 'name',
			headerName: 'Nombre',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ row: coordinator }) => (
				<Stack
					direction="row"
					alignItems="center"
					spacing={1.5}
					sx={{ minWidth: 0 }}
				>
					<InitialsAvatar name={coordinator.name} />
					<Typography
						variant="body2"
						fontWeight="medium"
						noWrap
					>
						{coordinator.name}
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
			renderCell: ({ value }) => (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ fontVariantNumeric: 'tabular-nums' }}
				>
					{value}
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
			field: 'companyBranch',
			headerName: 'Sucursal',
			flex: 1,
			minWidth: 140,
			disableColumnMenu: true,
			sortable: false,
			renderCell: ({ row: coordinator }) => (
				<Typography
					variant="body2"
					noWrap
				>
					{coordinator.companyBranch.name}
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
			getActions: ({ row: coordinator }) => [
				<GridActionsCellItem
					key="edit"
					label="Editar"
					icon={<NoteAlt />}
					showInMenu
					onClick={() => handleOpenCoordinatorDialog(coordinator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => setPasswordUserId(coordinator.userId)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => handleDeleteCoordinator(coordinator)}
				/>
			]
		}
	];

	const isEmpty = !isLoading && coordinators.length === 0;

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Coordinadores"
					subtitle="Gestiona los coordinadores y su sucursal"
					actions={
						<Button
							variant="contained"
							color="primary"
							size="large"
							startIcon={<Add />}
							onClick={() => handleOpenCoordinatorDialog('')}
							sx={{ fontWeight: 600 }}
						>
							Nuevo coordinador
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-0">
					<CoordinatorDialog
						open={isCoordinatorDialogOpen}
						coordinatorId={editingCoordinatorId}
						onClose={handleCloseCoordinatorDialog}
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
								ariaLabel="Buscar coordinadores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 } }}
							/>
						}
						footer={
							coordinators.length > 0 && (
								<Typography
									variant="caption"
									color="text.secondary"
								>
									{coordinators.length} {coordinators.length === 1 ? 'coordinador' : 'coordinadores'}
								</Typography>
							)
						}
						sx={{ flex: 1, minHeight: 0 }}
					>
						{isEmpty ? (
							<EmptyState
								icon={SupervisorAccount}
								title="Sin coordinadores"
								description={
									search
										? 'No hay coordinadores que coincidan con la búsqueda.'
										: 'Aún no hay coordinadores. Crea el primero con "Nuevo coordinador".'
								}
							/>
						) : (
							<DataGrid
								autoHeight
								hideFooter
								rows={coordinators}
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

export default Coordinators;
