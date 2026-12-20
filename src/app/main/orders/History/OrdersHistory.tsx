import { useState } from 'react';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';

import GenerateReportDialog from '../components/GenerateReportDialog/GenerateReportDialog';
import OrderDetailDialog from '../components/OrderDetailDialog/OrderDetailDialog';
import HistoryFilters from './components/HistoryFilters/HistoryFilters';
import OrdersHistoryTable from './components/OrdersHistoryTable/OrdersHistoryTable';
import useOrdersHistory from './hooks/useOrdersHistory';
import useOrdersHistoryFilters from './hooks/useOrdersHistoryFilters';

function OrdersHistory() {
	const { filters, queryFilters, hasActiveFilters, setFilter, clearFilters } = useOrdersHistoryFilters();
	const { rows, totalCount, isLoading, isFetchingNextPage, hasNextPage, sentinelRef } = useOrdersHistory(queryFilters);
	const [orderId, setOrderId] = useState<string>('');
	const [openDownloadReport, setOpenDownloadReport] = useState<boolean>(false);
	const [openDetail, setOpenDetail] = useState<boolean>(false);

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Historial de órdenes"
					subtitle={`Órdenes que ya salieron del flujo inicial${
						isLoading ? '' : ` · ${totalCount} ${totalCount === 1 ? 'orden' : 'órdenes'} en el historial`
					}`}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-full">
					<GenerateReportDialog
						id={orderId}
						open={openDownloadReport}
						onClose={() => {
							setOrderId('');
							setOpenDownloadReport(false);
						}}
					/>
					<OrderDetailDialog
						id={orderId}
						open={openDetail}
						onClose={() => {
							setOrderId('');
							setOpenDetail(false);
						}}
					/>
					<OrdersHistoryTable
						filters={
							<HistoryFilters
								filters={filters}
								hasActiveFilters={hasActiveFilters}
								onFilterChange={setFilter}
								onClear={clearFilters}
							/>
						}
						rows={rows}
						isLoading={isLoading}
						totalCount={totalCount}
						hasNextPage={hasNextPage}
						isFetchingNextPage={isFetchingNextPage}
						loadMoreRef={sentinelRef}
						onViewDetail={(orderIdToView) => {
							setOrderId(orderIdToView);
							setOpenDetail(true);
						}}
						onGenerateReport={(orderIdToReport) => {
							setOrderId(orderIdToReport);
							setOpenDownloadReport(true);
						}}
					/>
				</div>
			}
		/>
	);
}

export default OrdersHistory;
