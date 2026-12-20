import { ReactNode } from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { Add, Engineering, HistoryEdu, NoteAlt, RemoveCircleOutline, Visibility } from '@mui/icons-material';
import SyncLockIcon from '@mui/icons-material/SyncLock';
import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, GridOverlay } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import { BORDERED_LIST_DATA_GRID_SX, LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { IFumigatorsResponse } from 'src/app/requests/fumigators/useQueryFumigators';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
	}
	interface NoRowsOverlayPropsOverrides {
		hasSearch: boolean;
	}
}

interface FumigatorsGridFooterProps {
	shownCount: number;
}

interface FumigatorsNoRowsOverlayProps {
	hasSearch: boolean;
}

function FumigatorsNoRowsOverlay({ hasSearch }: FumigatorsNoRowsOverlayProps) {
	return (
		<GridOverlay>
			<EmptyState
				icon={Engineering}
				title="Sin fumigadores"
				description={
					hasSearch
						? 'No hay fumigadores que coincidan con la búsqueda.'
						: 'Aún no hay fumigadores. Crea el primero con "Nuevo fumigador".'
				}
			/>
		</GridOverlay>
	);
}

function FumigatorsGridFooter({ shownCount }: FumigatorsGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2.5 }}>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{shownCount} {shownCount === 1 ? 'fumigador' : 'fumigadores'}
			</Typography>
		</GridFooterContainer>
	);
}

interface FumigatorsTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	fumigators: IFumigatorsResponse;
	isLoading: boolean;
	/** Picks the empty-state wording: no matches vs. no fumigators yet. */
	hasSearch: boolean;
	onEditFumigator: (fumigatorId: string) => void;
	onChangePassword: (userId: string) => void;
	/** Opens the signature pad, to add a missing signature or replace the current one. */
	onSignFumigator: (fumigatorId: string) => void;
	onViewSignature: (signatureUrl: string) => void;
	onDeleteFumigator: (fumigator: IFumigatorsResponse[number]) => void;
}

function FumigatorsTable({
	filters,
	fumigators,
	isLoading,
	hasSearch,
	onEditFumigator,
	onChangePassword,
	onSignFumigator,
	onViewSignature,
	onDeleteFumigator
}: FumigatorsTableProps) {
	const columns: GridColDef<IFumigatorsResponse[number]>[] = [
		{
			field: 'name',
			headerName: 'Nombre',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ row: fumigator }) => (
				<Stack
					direction="row"
					alignItems="center"
					spacing={1.5}
					sx={{ minWidth: 0 }}
				>
					<InitialsAvatar name={fumigator.name} />
					<Typography
						variant="body2"
						fontWeight="medium"
						noWrap
					>
						{fumigator.name}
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
			renderCell: ({ row: fumigator }) => (
				<Typography
					variant="body2"
					noWrap
				>
					{fumigator.companyBranch.name}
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
			field: 'signature',
			headerName: 'Firma',
			width: 170,
			sortable: false,
			disableColumnMenu: true,
			renderCell: ({ row: fumigator }) => {
				if (fumigator.signature) {
					return (
						<Button
							size="small"
							startIcon={<Visibility />}
							onClick={() => onViewSignature(fumigator.signature ?? '')}
						>
							Ver
						</Button>
					);
				}
				return (
					<Stack
						direction="row"
						alignItems="center"
						spacing={1}
					>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Sin firma
						</Typography>
						<Button
							size="small"
							startIcon={<Add />}
							onClick={() => onSignFumigator(fumigator.id)}
						>
							Agregar
						</Button>
					</Stack>
				);
			}
		},
		{
			field: 'actions',
			headerName: 'Acciones',
			width: 100,
			disableColumnMenu: true,
			type: 'actions',
			getActions: ({ row: fumigator }) => [
				<GridActionsCellItem
					key="edit"
					label="Editar"
					icon={<NoteAlt />}
					showInMenu
					onClick={() => onEditFumigator(fumigator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => onChangePassword(fumigator.userId)}
				/>,
				<GridActionsCellItem
					key="update-signature"
					label="Actualizar firma"
					icon={<HistoryEdu />}
					showInMenu
					onClick={() => onSignFumigator(fumigator.id)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => onDeleteFumigator(fumigator)}
				/>
			]
		}
	];

	return (
		<>
			{filters}
			<DataGrid
				rows={fumigators}
				loading={isLoading}
				columns={columns}
				density="comfortable"
				disableRowSelectionOnClick
				getRowHeight={() => 'auto'}
				slots={{ footer: FumigatorsGridFooter, noRowsOverlay: FumigatorsNoRowsOverlay }}
				slotProps={{
					footer: { shownCount: fumigators.length },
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

export default FumigatorsTable;
