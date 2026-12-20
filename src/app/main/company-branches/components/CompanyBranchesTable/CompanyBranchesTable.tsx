import { ReactNode } from 'react';
import { Chip, Stack, Typography } from '@mui/material';
import { Delete, Edit, StoreOutlined } from '@mui/icons-material';
import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, GridOverlay } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { BORDERED_LIST_DATA_GRID_SX, LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { ICompanyBranchesResponse } from 'src/app/requests/company-branches/useQueryCompanyBranches';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
	}
	interface NoRowsOverlayPropsOverrides {
		hasSearch: boolean;
	}
}

interface CompanyBranchesGridFooterProps {
	shownCount: number;
}

function CompanyBranchesGridFooter({ shownCount }: CompanyBranchesGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2.5 }}>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				{shownCount} {shownCount === 1 ? 'sucursal' : 'sucursales'}
			</Typography>
		</GridFooterContainer>
	);
}

interface CompanyBranchesNoRowsOverlayProps {
	hasSearch: boolean;
}

function CompanyBranchesNoRowsOverlay({ hasSearch }: CompanyBranchesNoRowsOverlayProps) {
	return (
		<GridOverlay>
			<EmptyState
				icon={StoreOutlined}
				title="Sin sucursales"
				description={
					hasSearch
						? 'No hay sucursales que coincidan con la búsqueda.'
						: 'Aún no hay sucursales. Crea la primera con "Nueva sucursal".'
				}
			/>
		</GridOverlay>
	);
}

interface CompanyBranchesTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	companyBranches: ICompanyBranchesResponse;
	isLoading: boolean;
	/** Picks the empty-state wording: no matches vs. no branches yet. */
	hasSearch: boolean;
	onEditCompanyBranch: (companyBranchId: string) => void;
	onDeleteCompanyBranch: (companyBranch: ICompanyBranchesResponse[number]) => void;
}

function CompanyBranchesTable({
	filters,
	companyBranches,
	isLoading,
	hasSearch,
	onEditCompanyBranch,
	onDeleteCompanyBranch
}: CompanyBranchesTableProps) {
	const columns: GridColDef<ICompanyBranchesResponse[number]>[] = [
		{
			field: 'name',
			headerName: 'Nombre',
			flex: 1,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ row: companyBranch }) => (
				<Stack
					direction="row"
					alignItems="center"
					spacing={1}
					sx={{ minWidth: 0, height: '100%' }}
				>
					<Typography
						variant="body2"
						noWrap
					>
						{companyBranch.name}
					</Typography>
					{companyBranch.isMain && (
						<Chip
							label="Matriz"
							size="small"
							color="primary"
							variant="outlined"
						/>
					)}
				</Stack>
			)
		},
		{
			field: 'address',
			headerName: 'Dirección',
			flex: 2,
			minWidth: 240,
			disableColumnMenu: true,
			renderCell: ({ row: companyBranch }) =>
				companyBranch.address || (
					<Typography
						variant="body2"
						color="text.secondary"
						sx={{ lineHeight: 'inherit' }}
					>
						Sin dirección
					</Typography>
				)
		},
		{
			field: 'actions',
			headerName: 'Acciones',
			type: 'actions',
			width: 110,
			getActions: ({ row: companyBranch }) => {
				const editAction = (
					<GridActionsCellItem
						key="edit"
						label="Editar"
						icon={<Edit />}
						onClick={() => onEditCompanyBranch(companyBranch.id)}
					/>
				);

				// La matriz no se puede eliminar (el API responde 409).
				if (companyBranch.isMain) return [editAction];

				return [
					editAction,
					<GridActionsCellItem
						key="delete"
						label="Eliminar"
						icon={<Delete />}
						onClick={() => onDeleteCompanyBranch(companyBranch)}
					/>
				];
			}
		}
	];

	return (
		<>
			{filters}
			<DataGrid
				rows={companyBranches}
				loading={isLoading}
				columns={columns}
				density="comfortable"
				disableRowSelectionOnClick
				slots={{ footer: CompanyBranchesGridFooter, noRowsOverlay: CompanyBranchesNoRowsOverlay }}
				slotProps={{
					footer: { shownCount: companyBranches.length },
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

export default CompanyBranchesTable;
