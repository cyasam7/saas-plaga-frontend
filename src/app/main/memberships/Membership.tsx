import { DataGrid, GridActionsCellItem, GridColDef, GridOverlay } from '@mui/x-data-grid';
import { Button } from '@mui/material';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { BORDERED_LIST_DATA_GRID_SX, LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import PageLayout from 'app/core/page/PageLayout';
import { Add, CardMembership } from '@mui/icons-material';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import { useQueryMembershipsDatagrid } from 'src/app/requests/memberships/useQueryMembershipsDatagrid';
import { useMutationChangeMembershipIsActive } from 'src/app/requests/memberships/useMutationChangeMembershipIsActive';
import { useMutationExtendMembershipDueDate } from 'src/app/requests/memberships/useMutationExtendMembershipDueDate';
import dayjs from 'dayjs';
import { DATE_FORMAT } from 'src/app/shared/constants/dateFormat';
import DialogMembership from './components/DialogMembership/DialogMembership';
import { useState } from 'react';

function MembershipsNoRowsOverlay() {
	return (
		<GridOverlay>
			<EmptyState
				icon={CardMembership}
				title="Sin membresías"
				description='Aún no hay membresías. Crea la primera con "Nueva membresía".'
			/>
		</GridOverlay>
	);
}

function Order() {
	const {
		data = [],
		isLoading,
		refetch
	} = useQueryMembershipsDatagrid();
	const { mutateAsync: changeMembershipIsActive } = useMutationChangeMembershipIsActive();
	const { mutateAsync: extendMembershipDueDate } = useMutationExtendMembershipDueDate();

	const [openCreateMembershipDialog, setOpenCreateMembershipDialog] = useState(false);

	const columns: GridColDef[] = [
		{ field: 'id', headerName: 'ID', flex: 1 },
		{ field: 'tenantName', headerName: 'Nombre del tenant', flex: 1 },
		{ field: 'owner', headerName: 'Propietario', flex: 1 },
		{ field: 'ownerEmail', headerName: 'Email', flex: 1, },
		{ field: 'dueDate', headerName: 'Fecha de vencimiento', flex: 1, valueFormatter: (params) => dayjs(params.value).format(DATE_FORMAT) },
		{ field: 'isActive', headerName: 'Activo', type: 'boolean', flex: 1 },
		{
			headerName: 'Acciones',
			field: 'actions',
			sortable: false,
			minWidth: 50,
			align: 'center',
			type: 'actions',
			disableColumnMenu: true,
			getActions: (params) => {
				const tenantId = params.row.tenantId;
				return [
					<GridActionsCellItem
						key={0}
						label={`Cambiar estado ${params.row.isActive ? 'Inactivo' : 'Activo'}`}
						showInMenu
						onClick={() => {
							changeMembershipIsActive({ membershipId: params.row.id, isActive: !params.row.isActive, tenantId }).then(() => {
								refetch();
							});
						}}
					/>,
					<GridActionsCellItem
						key={1}
						label={`Cambiar fecha de vencimiento`}
						showInMenu
						onClick={() => {
							extendMembershipDueDate({ membershipId: params.row.id, dueDate: dayjs().add(1, 'month').toISOString(), tenantId }).then(() => {
								refetch();
							});
						}}
					/>,
				];
			}
		}
	];


	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Membresías"
					subtitle="Gestiona las membresías"
					actions={
						<Button
							color="primary"
							variant="contained"
							size="large"
							startIcon={<Add />}
							onClick={() => setOpenCreateMembershipDialog(true)}
							sx={{ fontWeight: 600 }}
						>
							Nueva membresía
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
					<DialogMembership
						onSubmit={() => refetch()}
						open={openCreateMembershipDialog}
						onClose={() => setOpenCreateMembershipDialog(false)}
					/>
					<DataGrid
						hideFooterPagination
						loading={isLoading}
						rows={data}
						columns={columns}
						initialState={{
							pagination: {
								paginationModel: { pageSize: 10 }
							}
						}}
						pageSizeOptions={[5, 10, 25]}
						getRowHeight={() => 'auto'}
						slots={{ noRowsOverlay: MembershipsNoRowsOverlay }}
						sx={{ ...LIST_DATA_GRID_SX, ...BORDERED_LIST_DATA_GRID_SX }}
					/>
				</div>
			}
		/>
	);
}

export default Order;
