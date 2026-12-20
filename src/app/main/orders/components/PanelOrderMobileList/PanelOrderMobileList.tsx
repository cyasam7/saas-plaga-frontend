import { ReactNode, useState } from 'react';
import { Box, Drawer, IconButton, Stack, Typography } from '@mui/material';
import { FilterList, ReceiptLong } from '@mui/icons-material';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { IOrdersDatagridResponse } from 'src/app/requests/orders/useQueryOrdersDatagrid';
import { MobileCard } from '../MobileCard/MobileCard';

interface PanelOrderMobileListProps {
	orders: IOrdersDatagridResponse['orders'];
	isLoading: boolean;
	/** Shown in the side drawer opened by the filter button. */
	filters: ReactNode;
	onAssignOrder: (orderId: string) => void;
	onRescheduleOrder: (orderId: string) => void;
	onCancelOrder: (orderId: string) => void;
	onDeleteOrder: (orderId: string) => Promise<void>;
}

function PanelOrderMobileList({
	orders,
	isLoading,
	filters,
	onAssignOrder,
	onRescheduleOrder,
	onCancelOrder,
	onDeleteOrder
}: PanelOrderMobileListProps) {
	const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

	return (
		<>
			<Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
				<IconButton
					color="primary"
					aria-label="Filtros"
					onClick={() => setIsFilterDrawerOpen(true)}
				>
					<FilterList />
				</IconButton>
			</Box>

			{orders.length === 0 && !isLoading ? (
				<EmptyState
					icon={ReceiptLong}
					title="Sin órdenes"
					description="No hay órdenes que coincidan con los filtros seleccionados."
				/>
			) : (
				<Stack
					spacing={2}
					sx={{
						flex: 1,
						overflowY: 'auto',
						pb: 2,
						'&::-webkit-scrollbar': {
							width: '8px',
							backgroundColor: 'transparent'
						},
						'&::-webkit-scrollbar-thumb': {
							backgroundColor: (theme) => theme.palette.divider,
							borderRadius: '4px'
						},
						scrollbarWidth: 'thin',
						scrollbarColor: (theme) => `${theme.palette.divider} transparent`
					}}
				>
					{orders.map((order) => (
						<MobileCard
							key={order.id}
							order={order}
							onAssign={onAssignOrder}
							onReschedule={onRescheduleOrder}
							onCancel={onCancelOrder}
							onDelete={onDeleteOrder}
						/>
					))}
				</Stack>
			)}

			<Drawer
				anchor="right"
				open={isFilterDrawerOpen}
				onClose={() => setIsFilterDrawerOpen(false)}
				PaperProps={{
					sx: {
						width: '80%',
						maxWidth: '360px',
						p: 2
					}
				}}
			>
				<div className="flex flex-col h-full">
					<div className="flex justify-between items-center mb-4">
						<Typography variant="h6">Filtros</Typography>
						<IconButton onClick={() => setIsFilterDrawerOpen(false)}>
							<FilterList />
						</IconButton>
					</div>
					{filters}
				</div>
			</Drawer>
		</>
	);
}

export default PanelOrderMobileList;
