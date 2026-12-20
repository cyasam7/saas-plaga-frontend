import { useTheme, useMediaQuery } from '@mui/material';
import { useState } from 'react';
import PageLayout from 'app/core/page/PageLayout';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import { useQueryOrdersDatagrid } from 'src/app/requests/orders/useQueryOrdersDatagrid';
import { useMutationDeleteOrder } from 'src/app/requests/orders/useMutationDeleteOrder';
import { useMutationCancelOrder } from 'src/app/requests/orders/useMutationCancelOrder';
import { useQueryOrdersDatagridStats } from 'src/app/requests/orders/useQueryOrdersDatagridStats';
import OrderDialog from './components/SaveOrderOrderDialog/OrderDialog';
import OrdersFilters from './components/OrdersFilters/OrdersFilters';
import { useQueryClients } from 'src/app/requests/clients/useQueryClients';
import OrdersHeader from './components/OrdersHeader/OrdersHeader';
import AssignOrderDialog from './components/AssignOrderDialog/AssignOrderDialog';
import RescheduleOrderDialog from './components/RescheduleOrderDialog/RescheduleOrderDialog';
import useOrdersFilters from './hooks/useOrdersFilters';
import PanelOrderTable from './components/PanelOrderTable/PanelOrderTable';
import PanelOrderMobileList from './components/PanelOrderMobileList/PanelOrderMobileList';

function Order() {
	const { openDialog } = useGlobalDialog();
	const theme = useTheme();
	const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
	const [open, setOpen] = useState<boolean>(false);
	const [openAssign, setOpenAssign] = useState<boolean>(false);
	const [openReschedule, setOpenReschedule] = useState<boolean>(false);
	const [shouldOpenDialogAssign, setShouldOpenDialogAssign] = useState<boolean>(false);
	const [orderId, setOrderId] = useState<string>('');

	// Los filtros viven en la URL y se resuelven en el backend: se mandan como query params.
	const { filters, query, setFilter, clearFilters } = useOrdersFilters();

	const { data = { orders: [], totalPrice: 0 }, isLoading, refetch: refetchOrders } = useQueryOrdersDatagrid(query);
	// El conteo de las pestañas va aparte: no depende de los filtros, así que no se recarga al filtrar.
	const { data: stats = { total: 0, today: 0, tomorrow: 0, pending: 0, passed: 0 }, refetch: refetchStats } =
		useQueryOrdersDatagridStats();
	const refetch = () => Promise.all([refetchOrders(), refetchStats()]);
	const { mutateAsync: deleteOrder } = useMutationDeleteOrder();
	const { mutateAsync: cancelOrder } = useMutationCancelOrder();

	const handleCancelOrder = (orderIdToCancel: string) => {
		openDialog({
			title: 'Cancelar orden',
			text: '¿Estas seguro que deseas cancelar la orden de servicio? Pasará al historial como cancelada.',
			onAccept: async () => {
				await cancelOrder({ orderId: orderIdToCancel });
				await refetch();
				displayToast({
					message: 'Se ha cancelado la orden',
					variant: 'success',
					autoHideDuration: 1000,
					anchorOrigin: {
						horizontal: 'right',
						vertical: 'top'
					}
				});
			}
		});
	};

	const orders = data.orders;
	const { data: clients = [] } = useQueryClients({});

	const handleDeleteOrder = (orderIdToDelete: string) => {
		openDialog({
			title: 'Advertencia',
			text: '¿Estas seguro que deseas eliminar la orden de servicio?',
			onAccept: async () => {
				await deleteOrder({ orderId: orderIdToDelete });
				await refetch();
				displayToast({
					message: 'Se ha eliminado correctamente',
					variant: 'success',
					autoHideDuration: 1000,
					anchorOrigin: {
						horizontal: 'right',
						vertical: 'top'
					}
				});
			}
		});
	};

	// MobileCard ya pide confirmación y muestra el toast.
	const handleDeleteMobileOrder = async (orderIdToDelete: string) => {
		await deleteOrder({ orderId: orderIdToDelete });
		await refetch();
	};

	const openAssignDialog = (orderIdToAssign: string) => {
		setOrderId(orderIdToAssign);
		setOpenAssign(true);
	};

	const openRescheduleDialog = (orderIdToReschedule: string) => {
		setOrderId(orderIdToReschedule);
		setOpenReschedule(true);
	};

	// El filtro de día vive en las pestañas del header.
	const renderFilters = () => (
		<OrdersFilters
			filters={filters}
			onFilterChange={setFilter}
			onClearFilters={clearFilters}
			clients={clients}
			isStacked={isMobile}
		/>
	);

	return (
		<PageLayout
			scroll='content'
			header={
				<OrdersHeader
					stats={stats}
					selectedDayFilter={filters.dayFilter}
					onDayFilterChange={(dayFilter) => setFilter('dayFilter', dayFilter)}
					onCreateOrder={() => {
						setOpen(true);
						setShouldOpenDialogAssign(true);
					}}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
					<OrderDialog
						open={open}
						onCancel={() => {
							setOpen(false);
							setOrderId('');
						}}
						shouldOpenDialogAssign={shouldOpenDialogAssign}
						onSubmit={async (orderId, shouldOpenDialogAssign) => {
							await refetch();
							if (shouldOpenDialogAssign) {
								setOrderId(orderId);
								setOpenAssign(true);
							}
							setShouldOpenDialogAssign(false);
						}}
					/>
					<AssignOrderDialog
						orderId={orderId}
						open={openAssign}
						onClose={() => {
							setOpenAssign(false);
							setOrderId('');
						}}
					/>
					<RescheduleOrderDialog
						orderId={orderId}
						open={openReschedule}
						currentOrderDate={orders.find((order) => order.id === orderId)?.date ?? null}
						onClose={() => {
							setOpenReschedule(false);
							setOrderId('');
						}}
					/>
					{isMobile ? (
						<PanelOrderMobileList
							orders={orders}
							isLoading={isLoading}
							filters={renderFilters()}
							onAssignOrder={openAssignDialog}
							onRescheduleOrder={openRescheduleDialog}
							onCancelOrder={handleCancelOrder}
							onDeleteOrder={handleDeleteMobileOrder}
						/>
					) : (
						<PanelOrderTable
							filters={renderFilters()}
							orders={orders}
							isLoading={isLoading}
							totalPrice={data.totalPrice}
							totalCount={stats.total}
							onAssignOrder={openAssignDialog}
							onRescheduleOrder={openRescheduleDialog}
							onCancelOrder={handleCancelOrder}
							onDeleteOrder={handleDeleteOrder}
						/>
					)}

				</div>
			}
		/>
	);
}

export default Order;
