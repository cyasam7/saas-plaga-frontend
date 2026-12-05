import { useState } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { PointOfSaleOutlined, TaskAlt, Visibility } from '@mui/icons-material';
import { DataGrid, GridActionsCellItem, GridColDef, gridClasses } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';
import { ICashClosingsDatagridResponse } from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';

import CashClosingDetailDialog from './CashClosingDetailDialog';
import { cashClosingColumns } from '../columns';
import useCashClosings from '../hooks/useCashClosings';
import { ICashClosingsFilters } from '../hooks/useCashClosingsFilters';
import { ROLES_FILTERING_BY_COMPANY_BRANCH } from '../../orders/utils';

export interface CashClosingsTabProps {
	filters: ICashClosingsFilters;
}

interface ISelectedCashClosing {
	id: string;
	/** Desde el botón "Confirmar": el detalle abre ya con el formulario de confirmación. */
	openConfirm: boolean;
}

/** Tabla de cortes enviados, con su detalle y la confirmación. */
function CashClosingsTab({ filters }: CashClosingsTabProps) {
	const { rows, totalCount, isLoading, isFetchingNextPage, hasNextPage, sentinelRef } = useCashClosings(filters);
	const [selectedCashClosing, setSelectedCashClosing] = useState<ISelectedCashClosing | null>(null);
	// Un coordinador solo ve su sucursal: la columna no le aporta nada.
	const canSeeCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);

	const columns: GridColDef<ICashClosingsDatagridResponse['data'][number]>[] = [
		...cashClosingColumns,
		{
			headerName: 'Acciones',
			field: 'actions',
			type: 'actions',
			sortable: false,
			flex: 0.6,
			minWidth: 100,
			align: 'center',
			disableColumnMenu: true,
			getActions: ({ row }) => [
				<GridActionsCellItem
					key="view-detail"
					label="Ver detalle"
					icon={<Visibility />}
					onClick={() => setSelectedCashClosing({ id: row.id, openConfirm: false })}
				/>,
				<GridActionsCellItem
					key="confirm"
					label="Confirmar recepción"
					icon={<TaskAlt />}
					disabled={row.status !== ECashClosingStatus.SUBMITTED}
					onClick={() => setSelectedCashClosing({ id: row.id, openConfirm: true })}
				/>
			]
		}
	];

	if (!isLoading && rows.length === 0) {
		return (
			<EmptyState
				icon={PointOfSaleOutlined}
				title="Sin cortes"
				description="No hay cortes de caja que coincidan con los filtros. Los técnicos los envían desde la pestaña Caja de la app."
			/>
		);
	}

	return (
		<>
			<DataGrid
				autoHeight
				hideFooter
				disableRowSelectionOnClick
				loading={isLoading}
				rows={rows}
				columns={columns}
				density="comfortable"
				getRowHeight={() => 'auto'}
				sx={{
					...LIST_DATA_GRID_SX,
					[`& .${gridClasses.cell}`]: { py: 1, px: 1, display: 'flex', alignItems: 'center' }
				}}
			/>

			{/* Sentinel: al entrar al viewport se carga la siguiente página. */}
			<Box
				ref={sentinelRef}
				sx={{ display: 'flex', justifyContent: 'center', py: isFetchingNextPage ? 2 : 0, minHeight: 8 }}
			>
				{isFetchingNextPage && <CircularProgress size={24} />}
			</Box>

			{!isLoading && (
				<Typography
					variant="caption"
					color="text.secondary"
				>
					{hasNextPage
						? `Mostrando ${rows.length} de ${totalCount} cortes`
						: `${totalCount} ${totalCount === 1 ? 'corte' : 'cortes'} en total`}
					{canSeeCompanyBranch ? '' : ' de tu sucursal'}
				</Typography>
			)}

			{selectedCashClosing && (
				<CashClosingDetailDialog
					key={selectedCashClosing.id}
					cashClosingId={selectedCashClosing.id}
					openConfirmOnLoad={selectedCashClosing.openConfirm}
					onClose={() => setSelectedCashClosing(null)}
				/>
			)}
		</>
	);
}

export default CashClosingsTab;
