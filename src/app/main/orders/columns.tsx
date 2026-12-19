import { Box, ButtonBase, Link, Stack, Typography } from '@mui/material';
import { Add } from '@mui/icons-material';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import dayjs from 'dayjs';
import { GridColDef } from '@mui/x-data-grid';

import { formatCurrency } from 'src/app/shared/constants/formatCurrency';
import ChipOrder from 'src/app/main/orders/components/ChipOrder/ChipOrder';
import { IOrdersDatagridResponse } from 'src/app/requests/orders/useQueryOrdersDatagrid';
import { statusLabel } from './utils';

interface IBuildOrdersColumnsOptions {
	onAssignOrder: (orderId: string) => void;
}

export function buildOrdersColumns({
	onAssignOrder
}: IBuildOrdersColumnsOptions): GridColDef<IOrdersDatagridResponse['orders'][number]>[] {
	return [
		{
			headerName: 'Cliente',
			field: 'client',
			sortable: false,
			flex: 1.3,
			minWidth: 170,
			disableColumnMenu: true,
			valueGetter: ({ row }) => row.client.name,
			renderCell: ({ row }) => (
				<Stack spacing={0.25}>
					<Typography variant="subtitle2" fontWeight="bold" sx={{ wordBreak: 'break-word' }}>
						{row.client.name}
					</Typography>
					<Typography variant="caption" color="text.secondary">
						{row.isFollowUp ? `${row.folio} · Seguimiento` : row.folio}
					</Typography>
				</Stack>
			)
		},
		{
			headerName: 'Dirección',
			field: 'address',
			sortable: false,
			flex: 1.7,
			minWidth: 200,
			disableColumnMenu: true,
			valueGetter: ({ row }) => row.client.address,
			renderCell: ({ value }) => (
				<Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
					{value}
				</Typography>
			)
		},
		{
			// Solo la ven los administradores: `Orders.tsx` la oculta para un coordinador (solo ve su sucursal).
			headerName: 'Sucursal',
			field: 'companyBranchName',
			sortable: false,
			flex: 1,
			minWidth: 140,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
					{value}
				</Typography>
			)
		},
		{
			headerName: 'Teléfono',
			field: 'phone',
			sortable: false,
			flex: 0.9,
			minWidth: 130,
			disableColumnMenu: true,
			valueGetter: ({ row }) => row.client.phoneFormatted,
			renderCell: ({ row }) => (
				<Link href={`tel:${row.client.phone}`} variant="body2" color="primary" underline="hover">
					{row.client.phoneFormatted}
				</Link>
			)
		},
		{
			headerName: 'Fecha y hora',
			field: 'date',
			sortable: false,
			flex: 0.9,
			minWidth: 120,
			disableColumnMenu: true,
			renderCell: ({ row }) => (
				<Stack spacing={0.25}>
					<Typography variant="body2">{dayjs(row.date).format('D MMM YYYY')}</Typography>
					<Typography variant="caption" color="text.secondary">
						{dayjs(row.date).format('HH:mm [h]')}
					</Typography>
				</Stack>
			)
		},
		{
			headerName: 'Estatus',
			field: 'status',
			sortable: false,
			flex: 0.9,
			minWidth: 130,
			disableColumnMenu: true,
			valueGetter: ({ row }) => statusLabel[row.status],
			renderCell: ({ row }) => <ChipOrder status={row.status} />
		},
		{
			headerName: 'Costo',
			field: 'price',
			sortable: false,
			align: 'right',
			headerAlign: 'right',
			flex: 0.8,
			minWidth: 110,
			disableColumnMenu: true,
			valueFormatter: ({ value }) => `$${formatCurrency(String(value))}`,
			renderCell: ({ value }) => (
				<Typography variant="body2" fontWeight="bold" sx={{ fontVariantNumeric: 'tabular-nums' }}>
					${formatCurrency(String(value))}
				</Typography>
			)
		},
		{
			headerName: 'Fumigador',
			field: 'assignedName',
			sortable: false,
			flex: 1.2,
			minWidth: 200,
			disableColumnMenu: true,
			renderCell: ({ row }) => {
				if (!row.assignedName) {
					return (
						<ButtonBase
							onClick={() => onAssignOrder(row.id)}
							aria-label={`Asignar fumigador a ${row.folio}`}
							sx={{ gap: 1, borderRadius: 1 }}
						>
							<Box
								sx={{
									width: 28,
									height: 28,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									borderRadius: '50%',
									border: 1,
									borderStyle: 'dashed',
									borderColor: 'text.disabled',
									color: 'text.secondary'
								}}
							>
								<Add sx={{ fontSize: 16 }} />
							</Box>
							<Typography variant="body2" color="text.secondary" fontStyle="italic">
								Sin asignar
							</Typography>
						</ButtonBase>
					);
				}

				return (
					<Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
						<InitialsAvatar name={row.assignedName} />
						<Typography variant="body2" noWrap>
							{row.assignedName}
						</Typography>
					</Stack>
				);
			}
		}
	];
}
