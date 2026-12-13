import { Stack, Typography } from '@mui/material';
import { GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';

import { DATE_FORMAT, TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { ICashClosingsDatagridResponse } from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';

import CashClosingStatusChip from './components/CashClosingStatusChip';
import { formatCashAmount, formatCashDifference, getCashDifferenceColor } from './utils';

type CashClosingRow = ICashClosingsDatagridResponse['data'][number];

const AMOUNT_COLUMN: Partial<GridColDef<CashClosingRow>> = {
	sortable: false,
	disableColumnMenu: true,
	flex: 0.8,
	minWidth: 110,
	align: 'right',
	headerAlign: 'right'
};

/** Columnas de la tabla de cortes; la fila abre el detalle, donde se confirma. */
export const cashClosingColumns: GridColDef<CashClosingRow>[] = [
	{
		headerName: 'Técnico',
		field: 'fumigatorName',
		sortable: false,
		disableColumnMenu: true,
		flex: 1.3,
		minWidth: 160,
		renderCell: ({ row }) => (
			<Stack spacing={0.25}>
				<Typography
					variant="subtitle2"
					fontWeight="bold"
				>
					{row.fumigatorName}
				</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
				>
					{row.companyBranchName}
				</Typography>
			</Stack>
		)
	},
	{
		headerName: 'Enviado',
		field: 'submittedAt',
		sortable: false,
		disableColumnMenu: true,
		flex: 1,
		minWidth: 140,
		renderCell: ({ row }) => (
			<Stack spacing={0.25}>
				<Typography variant="body2">{dayjs(row.submittedAt).format(DATE_FORMAT)}</Typography>
				<Typography
					variant="caption"
					color="text.secondary"
				>
					{dayjs(row.submittedAt).format(TIME_FORMAT)}
				</Typography>
			</Stack>
		)
	},
	{
		headerName: 'Órdenes',
		field: 'collectedOrdersCount',
		sortable: false,
		disableColumnMenu: true,
		flex: 0.7,
		minWidth: 100,
		renderCell: ({ row }) => (
			<Stack spacing={0.25}>
				<Typography variant="body2">{row.collectedOrdersCount} cobradas</Typography>
				{row.cancelledOrdersCount > 0 && (
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{row.cancelledOrdersCount} {row.cancelledOrdersCount === 1 ? 'cancelada' : 'canceladas'}
					</Typography>
				)}
			</Stack>
		)
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'A entregar',
		field: 'expectedCashAmount',
		renderCell: ({ value }) => (
			<Typography
				variant="body2"
				fontWeight={600}
			>
				{formatCashAmount(value as number)}
			</Typography>
		)
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'Declarado',
		field: 'declaredCashAmount',
		renderCell: ({ value }) => <Typography variant="body2">{formatCashAmount(value as number)}</Typography>
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'Diferencia',
		field: 'differenceAmount',
		minWidth: 140,
		renderCell: ({ value }) => (
			<Typography
				variant="body2"
				fontWeight={value === 0 ? 'normal' : 'bold'}
				color={getCashDifferenceColor(value as number)}
			>
				{formatCashDifference(value as number)}
			</Typography>
		)
	},
	{
		headerName: 'Estado',
		field: 'status',
		sortable: false,
		disableColumnMenu: true,
		flex: 0.9,
		minWidth: 140,
		renderCell: ({ row }) => <CashClosingStatusChip status={row.status} />
	}
];
