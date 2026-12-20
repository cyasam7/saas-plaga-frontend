import { ReactNode, RefObject } from 'react';
import { Box, CircularProgress, Paper, Typography } from '@mui/material';
import { FileDownload, ReceiptLong, Visibility } from '@mui/icons-material';
import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, gridClasses } from '@mui/x-data-grid';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { EStatusOrder } from 'src/app/requests/orders/types';
import { IOrdersHistoryResponse } from 'src/app/requests/orders/useQueryOrdersHistory';
import { columnsOrdersHistory } from '../../columns';
import { ROLES_FILTERING_BY_COMPANY_BRANCH } from '../../../utils';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
		totalCount: number;
		hasNextPage: boolean;
		isFetchingNextPage: boolean;
		loadMoreRef: RefObject<HTMLDivElement>;
	}
}

const CAN_GENERATE_REPORT_STATUSES = [EStatusOrder.DONE, EStatusOrder.FINISHED];

const BORDERED_PANEL_SX = {
	flex: 1,
	border: 1,
	borderColor: 'divider',
	borderRadius: 2,
	backgroundColor: 'background.paper'
} as const;

interface OrdersHistoryTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	rows: IOrdersHistoryResponse['data'];
	isLoading: boolean;
	totalCount: number;
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	/** From `useOrdersHistory`: loads the next page when it scrolls into view. */
	loadMoreRef: RefObject<HTMLDivElement>;
	onViewDetail: (orderId: string) => void;
	onGenerateReport: (orderId: string) => void;
}

interface OrdersHistoryGridFooterProps {
	shownCount: number;
	totalCount: number;
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	loadMoreRef: RefObject<HTMLDivElement>;
}

function OrdersHistoryGridFooter({
	shownCount,
	totalCount,
	hasNextPage,
	isFetchingNextPage,
	loadMoreRef
}: OrdersHistoryGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2, flexDirection: 'column', alignItems: 'stretch' }}>
			{/* The grid grows with the page, so this footer comes into view once the last row has been scrolled to. */}
			<Box
				ref={loadMoreRef}
				sx={{ display: 'flex', justifyContent: 'center', py: isFetchingNextPage ? 2 : 0, minHeight: 8 }}
			>
				{isFetchingNextPage && <CircularProgress size={24} />}
			</Box>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ pb: 1.5 }}
			>
				{hasNextPage
					? `Mostrando ${shownCount} de ${totalCount} órdenes`
					: `${totalCount} ${totalCount === 1 ? 'orden' : 'órdenes'} en total`}
			</Typography>
		</GridFooterContainer>
	);
}

function OrdersHistoryTable({
	filters,
	rows,
	isLoading,
	totalCount,
	hasNextPage,
	isFetchingNextPage,
	loadMoreRef,
	onViewDetail,
	onGenerateReport
}: OrdersHistoryTableProps) {
	// Un coordinador solo ve su sucursal: la columna no le aporta nada.
	const canSeeCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);
	const isEmpty = !isLoading && rows.length === 0;

	const columns: GridColDef<IOrdersHistoryResponse['data'][number]>[] = [
		...columnsOrdersHistory,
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
					onClick={() => onViewDetail(row.id)}
				/>,
				<GridActionsCellItem
					key="download-report"
					label="Generar reporte"
					icon={<FileDownload />}
					disabled={!CAN_GENERATE_REPORT_STATUSES.includes(row.status)}
					onClick={() => onGenerateReport(row.id)}
				/>
			]
		}
	];

	return (
		<>
			<Box sx={{ mb: 2 }}>{filters}</Box>
			{isEmpty ? (
				// With `autoHeight` the grid's no-rows overlay only gets ~2 rows of height, too small for the empty state.
				<Paper
					elevation={0}
					sx={{ ...BORDERED_PANEL_SX, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
				>
					<EmptyState
						icon={ReceiptLong}
						title="Sin órdenes"
						description="No hay órdenes en el historial que coincidan con los filtros seleccionados."
					/>
				</Paper>
			) : (
				<DataGrid
					autoHeight
					disableRowSelectionOnClick
					loading={isLoading}
					rows={rows}
					columns={columns}
					columnVisibilityModel={{ companyBranchName: canSeeCompanyBranch }}
					density="comfortable"
					getRowHeight={() => 'auto'}
					slots={{ footer: OrdersHistoryGridFooter }}
					slotProps={{
						footer: { shownCount: rows.length, totalCount, hasNextPage, isFetchingNextPage, loadMoreRef }
					}}
					sx={{
						...LIST_DATA_GRID_SX,
						...BORDERED_PANEL_SX,
						[`& .${gridClasses.cell}`]: { py: 1, px: 1, display: 'flex', alignItems: 'center' },
						'& [data-field="folio"]': { pl: 2.5 },
						'& [data-field="actions"]': { pr: 2 }
					}}
				/>
			)}
		</>
	);
}

export default OrdersHistoryTable;
