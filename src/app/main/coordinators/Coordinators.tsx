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
import { coordinatorKeys } from 'src/app/requests/coordinators/keys';
import { ICoordinatorsResponse, useQueryCoordinators } from 'src/app/requests/coordinators/useQueryCoordinators';
import { useMutationDeleteCoordinator } from 'src/app/requests/coordinators/useMutationDeleteCoordinator';

import CoordinatorDialog from './components/CoordinatorDialog/CoordinatorDialog';
import CoordinatorsTable from './components/CoordinatorsTable/CoordinatorsTable';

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
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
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
					<CoordinatorsTable
						filters={
							<SearchField
								placeholder="Buscar por nombre, correo o teléfono"
								ariaLabel="Buscar coordinadores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 }, mb: 2 }}
							/>
						}
						coordinators={coordinators}
						isLoading={isLoading}
						hasSearch={Boolean(search)}
						onEditCoordinator={handleOpenCoordinatorDialog}
						onChangePassword={setPasswordUserId}
						onDeleteCoordinator={handleDeleteCoordinator}
					/>
				</div>
			}
		/>
	);
}

export default Coordinators;
