import { DataGrid, GridActionsCellItem, GridColDef, GridFooterContainer, GridOverlay } from '@mui/x-data-grid';
import { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { Block, Delete, EventRepeat, ReceiptLong } from '@mui/icons-material';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import { formatCurrency } from 'src/app/shared/constants/formatCurrency';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { IOrdersDatagridResponse } from 'src/app/requests/orders/useQueryOrdersDatagrid';
import { EStatusOrder } from 'src/app/requests/orders/types';
import { buildOrdersColumns } from '../../columns';
import { ROLES_FILTERING_BY_COMPANY_BRANCH } from '../../utils';
import '../../styles/actionButtons.css';

declare module '@mui/x-data-grid' {
	interface FooterPropsOverrides {
		totalPrice: number;
		shownCount: number;
		totalCount: number;
	}
}

// Mismos estatus que aceptan RescheduleOrder y CancelOrder en el API.
const EDITABLE_STATUSES = [EStatusOrder.CREATED, EStatusOrder.ASSIGNED, EStatusOrder.PASSED];

interface PanelOrderTableProps {
	/** Filter bar shown above the grid. */
	filters: ReactNode;
	orders: IOrdersDatagridResponse['orders'];
	isLoading: boolean;
	totalPrice: number;
	totalCount: number;
	onAssignOrder: (orderId: string) => void;
	onRescheduleOrder: (orderId: string) => void;
	onCancelOrder: (orderId: string) => void;
	onDeleteOrder: (orderId: string) => void;
}

interface OrdersGridFooterProps {
	totalPrice: number;
	shownCount: number;
	totalCount: number;
}

function OrdersGridFooter({ totalPrice, shownCount, totalCount }: OrdersGridFooterProps) {
	return (
		<GridFooterContainer sx={{ px: 2, justifyContent: 'space-between' }}>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				Total filtrado:{' '}
				<Typography
					component="span"
					variant="caption"
					fontWeight="bold"
					color="text.primary"
				>
					${formatCurrency(totalPrice)}
				</Typography>
			</Typography>
			<Typography
				variant="caption"
				color="text.secondary"
			>
				Mostrando {shownCount} de {totalCount}
			</Typography>
		</GridFooterContainer>
	);
}

function OrdersNoRowsOverlay() {
	return (
		<GridOverlay>
			<EmptyState
				icon={ReceiptLong}
				title="Sin órdenes"
				description="No hay órdenes que coincidan con los filtros seleccionados."
			/>
		</GridOverlay>
	);
}

function PanelOrderTable({
	filters,
	orders,
	isLoading,
	totalPrice,
	totalCount,
	onAssignOrder,
	onRescheduleOrder,
	onCancelOrder,
	onDeleteOrder
}: PanelOrderTableProps) {
	// Un coordinador solo ve su sucursal: la columna no le aporta nada.
	const canSeeCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);

	const columns: GridColDef<IOrdersDatagridResponse['orders'][number]>[] = [
		...buildOrdersColumns({ onAssignOrder }),
		{
			headerName: '',
			field: 'actions',
			sortable: false,
			width: 56,
			align: 'center',
			type: 'actions',
			disableColumnMenu: true,
			getActions: ({ row }) => [
				<GridActionsCellItem
					key="assign"
					label={row.assignedId ? 'Reasignar' : 'Asignar'}
					icon={<AssignmentIndIcon />}
					showInMenu
					onClick={() => onAssignOrder(row.id)}
					disabled={[EStatusOrder.DONE, EStatusOrder.FINISHED].includes(row.status)}
					className="action-button"
				/>,
				<GridActionsCellItem
					key="reschedule"
					label="Cambiar fecha"
					icon={<EventRepeat />}
					showInMenu
					onClick={() => onRescheduleOrder(row.id)}
					disabled={!EDITABLE_STATUSES.includes(row.status)}
					className="action-button"
				/>,
				<GridActionsCellItem
					key="cancel"
					label="Cancelar"
					icon={<Block />}
					showInMenu
					onClick={() => onCancelOrder(row.id)}
					disabled={!EDITABLE_STATUSES.includes(row.status)}
					className="action-button delete"
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<Delete />}
					showInMenu
					onClick={() => onDeleteOrder(row.id)}
					className="action-button delete"
				/>
			]
		}
	];

	return (
		<>
			<Box sx={{ mb: 2 }}>{filters}</Box>
			<DataGrid
				loading={isLoading}
				rows={orders}
				columns={columns}
				columnVisibilityModel={{ companyBranchName: canSeeCompanyBranch }}
				rowSelection={false}
				density="comfortable"
				getRowHeight={() => 'auto'}
				slots={{ footer: OrdersGridFooter, noRowsOverlay: OrdersNoRowsOverlay }}
				slotProps={{ footer: { totalPrice, shownCount: orders.length, totalCount } }}
				sx={{
					...LIST_DATA_GRID_SX,
					flex: 1,
					minHeight: 400,
					border: 1,
					borderColor: 'divider',
					borderRadius: 2,
					backgroundColor: 'background.paper',
					'& [data-field="client"]': { pl: 2.5 },
					'& [data-field="actions"]': { pr: 2 }
				}}
			/>
		</>
	);
}

export default PanelOrderTable;
