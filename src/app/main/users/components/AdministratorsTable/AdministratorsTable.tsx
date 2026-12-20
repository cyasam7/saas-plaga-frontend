import { ReactNode } from 'react';
import { Chip, Stack, Typography } from '@mui/material';
import { AdminPanelSettings, NoteAlt, RemoveCircleOutline } from '@mui/icons-material';
import SyncLockIcon from '@mui/icons-material/SyncLock';
import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, GridOverlay } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import { BORDERED_LIST_DATA_GRID_SX, LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { IAdministratorsResponse } from 'src/app/requests/administrators/useQueryAdministrators';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
	}
	interface NoRowsOverlayPropsOverrides {
		hasSearch: boolean;
	}
}

interface AdministratorsGridFooterProps {
	shownCount: number;
}

function AdministratorsGridFooter({ shownCount }: AdministratorsGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2.5 }}>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{shownCount} {shownCount === 1 ? 'administrador' : 'administradores'}
			</Typography>
		</GridFooterContainer>
	);
}

interface AdministratorsNoRowsOverlayProps {
	hasSearch: boolean;
}

function AdministratorsNoRowsOverlay({ hasSearch }: AdministratorsNoRowsOverlayProps) {
	return (
		<GridOverlay>
			<EmptyState
				icon={AdminPanelSettings}
				title="Sin administradores"
				description={
					hasSearch
						? 'No hay administradores que coincidan con la búsqueda.'
						: 'Aún no hay otros administradores. Crea uno con "Nuevo administrador".'
				}
			/>
		</GridOverlay>
	);
}

interface AdministratorsTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	administrators: IAdministratorsResponse;
	isLoading: boolean;
	/** Picks the empty-state wording: no matches vs. no administrators yet. */
	hasSearch: boolean;
	onEditAdministrator: (administratorId: string) => void;
	/** The administrator's id is also their user id (`PATCH /user/change-password/:id`). */
	onChangePassword: (userId: string) => void;
	onDeleteAdministrator: (administrator: IAdministratorsResponse[number]) => void;
}

function AdministratorsTable({
	filters,
	administrators,
	isLoading,
	hasSearch,
	onEditAdministrator,
	onChangePassword,
	onDeleteAdministrator
}: AdministratorsTableProps) {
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
					onClick={() => onEditAdministrator(administrator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => onChangePassword(administrator.id)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => onDeleteAdministrator(administrator)}
				/>
			]
		}
	];

	return (
		<>
			{filters}
			<DataGrid
				rows={administrators}
				loading={isLoading}
				columns={columns}
				density="comfortable"
				disableRowSelectionOnClick
				getRowHeight={() => 'auto'}
				slots={{ footer: AdministratorsGridFooter, noRowsOverlay: AdministratorsNoRowsOverlay }}
				slotProps={{
					footer: { shownCount: administrators.length },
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

export default AdministratorsTable;
