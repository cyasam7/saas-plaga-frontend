import { ReactNode, RefObject, useState } from 'react';
import { Box, CircularProgress, Paper, Typography } from '@mui/material';
import { PointOfSaleOutlined } from '@mui/icons-material';
import { DataGrid, GridFooterContainer, gridClasses } from '@mui/x-data-grid';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';

import CashClosingDetailDialog from './CashClosingDetailDialog';
import { cashClosingColumns } from '../columns';
import useCashClosings from '../hooks/useCashClosings';
import { ICashClosingsFilters } from '../hooks/useCashClosingsFilters';
import { ROLES_FILTERING_BY_COMPANY_BRANCH } from '../../orders/utils';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		shownCount: number;
		totalCount: number;
		hasNextPage: boolean;
		isFetchingNextPage: boolean;
		loadMoreRef: RefObject<HTMLDivElement>;
		isOwnCompanyBranchOnly: boolean;
	}
}

// Grows with the page (`autoHeight`) instead of filling it: the next page loads when the footer scrolls into view.
const BORDERED_PANEL_SX = {
	flex: 1,
	border: 1,
	borderColor: 'divider',
	borderRadius: 2,
	backgroundColor: 'background.paper'
} as const;

export interface CashClosingsTabProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	queryFilters: ICashClosingsFilters;
}

interface CashClosingsGridFooterProps {
	shownCount: number;
	totalCount: number;
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	loadMoreRef: RefObject<HTMLDivElement>;
	isOwnCompanyBranchOnly: boolean;
}

function CashClosingsGridFooter({
	shownCount,
	totalCount,
	hasNextPage,
	isFetchingNextPage,
	loadMoreRef,
	isOwnCompanyBranchOnly
}: CashClosingsGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2.5, flexDirection: 'column', alignItems: 'stretch' }}>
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
					? `Mostrando ${shownCount} de ${totalCount} cortes`
					: `${totalCount} ${totalCount === 1 ? 'corte' : 'cortes'} en total`}
				{isOwnCompanyBranchOnly ? ' de tu sucursal' : ''}
			</Typography>
		</GridFooterContainer>
	);
}

/** Tabla de cortes enviados, con su detalle y la confirmación. */
function CashClosingsTab({ filters, queryFilters }: CashClosingsTabProps) {
	const { rows, totalCount, isLoading, isFetchingNextPage, hasNextPage, sentinelRef } = useCashClosings(queryFilters);
	const [selectedCashClosingId, setSelectedCashClosingId] = useState('');
	// Un coordinador solo ve su sucursal: la columna no le aporta nada.
	const canSeeCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);
	const isEmpty = !isLoading && rows.length === 0;

	return (
		<>
			{filters}
			{isEmpty ? (
				// With `autoHeight` the grid's no-rows overlay only gets ~2 rows of height, too small for the empty state.
				<Paper
					elevation={0}
					sx={{ ...BORDERED_PANEL_SX, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
				>
					<EmptyState
						icon={PointOfSaleOutlined}
						title="Sin cortes"
						description="No hay cortes de caja que coincidan con los filtros. Los técnicos los envían desde la pestaña Caja de la app."
					/>
				</Paper>
			) : (
				<DataGrid
					autoHeight
					disableRowSelectionOnClick
					onRowClick={({ row }) => setSelectedCashClosingId(row.id)}
					loading={isLoading}
					rows={rows}
					columns={cashClosingColumns}
					density="comfortable"
					getRowHeight={() => 'auto'}
					slots={{ footer: CashClosingsGridFooter }}
					slotProps={{
						footer: {
							shownCount: rows.length,
							totalCount,
							hasNextPage,
							isFetchingNextPage,
							loadMoreRef: sentinelRef,
							isOwnCompanyBranchOnly: !canSeeCompanyBranch
						}
					}}
					sx={{
						...LIST_DATA_GRID_SX,
						...BORDERED_PANEL_SX,
						[`& .${gridClasses.cell}`]: { py: 1, px: 1, display: 'flex', alignItems: 'center' },
						[`& .${gridClasses.row}`]: { cursor: 'pointer' },
						'& [data-field="fumigatorName"]': { pl: 2.5 },
						'& [data-field="status"]': { pr: 2 }
					}}
				/>
			)}

			{selectedCashClosingId && (
				<CashClosingDetailDialog
					key={selectedCashClosingId}
					cashClosingId={selectedCashClosingId}
					onClose={() => setSelectedCashClosingId('')}
				/>
			)}
		</>
	);
}

export default CashClosingsTab;
