import { ReactNode } from 'react';
import { Chip, Stack, Typography } from '@mui/material';
import { NoteAlt, RemoveCircleOutline, SupervisorAccount } from '@mui/icons-material';
import SyncLockIcon from '@mui/icons-material/SyncLock';
import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, GridOverlay } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import { BORDERED_LIST_DATA_GRID_SX, LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { ICoordinatorsResponse } from 'src/app/requests/coordinators/useQueryCoordinators';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
	}
	interface NoRowsOverlayPropsOverrides {
		hasSearch: boolean;
	}
}

interface CoordinatorsGridFooterProps {
	shownCount: number;
}

function CoordinatorsGridFooter({ shownCount }: CoordinatorsGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2.5 }}>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{shownCount} {shownCount === 1 ? 'coordinador' : 'coordinadores'}
			</Typography>
		</GridFooterContainer>
	);
}

interface CoordinatorsNoRowsOverlayProps {
	hasSearch: boolean;
}

function CoordinatorsNoRowsOverlay({ hasSearch }: CoordinatorsNoRowsOverlayProps) {
	return (
		<GridOverlay>
			<EmptyState
				icon={SupervisorAccount}
				title="Sin coordinadores"
				description={
					hasSearch
						? 'No hay coordinadores que coincidan con la búsqueda.'
						: 'Aún no hay coordinadores. Crea el primero con "Nuevo coordinador".'
				}
			/>
		</GridOverlay>
	);
}

interface CoordinatorsTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	coordinators: ICoordinatorsResponse;
	isLoading: boolean;
	/** Picks the empty-state wording: no matches vs. no coordinators yet. */
	hasSearch: boolean;
	onEditCoordinator: (coordinatorId: string) => void;
	onChangePassword: (userId: string) => void;
	onDeleteCoordinator: (coordinator: ICoordinatorsResponse[number]) => void;
}

function CoordinatorsTable({
	filters,
	coordinators,
	isLoading,
	hasSearch,
	onEditCoordinator,
	onChangePassword,
	onDeleteCoordinator
}: CoordinatorsTableProps) {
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
					onClick={() => onEditCoordinator(coordinator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => onChangePassword(coordinator.userId)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => onDeleteCoordinator(coordinator)}
				/>
			]
		}
	];

	return (
		<>
			{filters}
			<DataGrid
				rows={coordinators}
				loading={isLoading}
				columns={columns}
				density="comfortable"
				disableRowSelectionOnClick
				getRowHeight={() => 'auto'}
				slots={{ footer: CoordinatorsGridFooter, noRowsOverlay: CoordinatorsNoRowsOverlay }}
				slotProps={{
					footer: { shownCount: coordinators.length },
					noRowsOverlay: { hasSearch }
				}}
				sx={{
					...LIST_DATA_GRID_SX,
					...BORDERED_LIST_DATA_GRID_SX,
					'& [data-field="name"]': { pl: 2.5 },
					'& [data-field="actions"]': { pr: 2 }
				}}
			/>
		</>
	);
}

export default CoordinatorsTable;
