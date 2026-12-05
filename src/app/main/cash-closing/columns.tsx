import { Stack, Typography } from '@mui/material';
import { GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';

import { DATE_FORMAT, TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { ICashClosingsDatagridResponse } from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';

import CashClosingStatusChip from './components/CashClosingStatusChip';
import { formatCashAmount } from './utils';

type CashClosingRow = ICashClosingsDatagridResponse['data'][number];

const AMOUNT_COLUMN: Partial<GridColDef<CashClosingRow>> = {
	sortable: false,
	disableColumnMenu: true,
	flex: 0.8,
	minWidth: 110,
	align: 'right',
	headerAlign: 'right'
};

/** Columnas de la tabla de cortes; la de acciones se agrega en la pestaña. */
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
		headerName: 'Cobrado',
		field: 'collectedCashAmount',
		renderCell: ({ value }) => <Typography variant="body2">{formatCashAmount(value as number)}</Typography>
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'Gastos',
		field: 'expensesAmount',
		renderCell: ({ value }) => (
			<Typography
				variant="body2"
				color={(value as number) > 0 ? 'error.main' : 'text.secondary'}
			>
				{(value as number) > 0 ? formatCashAmount(-(value as number)) : '—'}
			</Typography>
		)
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'A entregar',
		field: 'expectedCashAmount',
		valueGetter: ({ row }) => row.collectedCashAmount - row.expensesAmount,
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
		headerName: 'Entregado',
		field: 'declaredCashAmount',
		renderCell: ({ value }) => <Typography variant="body2">{formatCashAmount(value as number)}</Typography>
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'Diferencia',
		field: 'difference',
		// Contra lo recibido si ya se confirmó; si no, contra lo que declaró el técnico.
		valueGetter: ({ row }) =>
			(row.receivedCashAmount ?? row.declaredCashAmount) - (row.collectedCashAmount - row.expensesAmount),
		renderCell: ({ value }) => {
			const difference = value as number;
			return (
				<Typography
					variant="body2"
					fontWeight={difference === 0 ? 'normal' : 'bold'}
					color={difference < 0 ? 'error.main' : difference > 0 ? 'warning.dark' : 'text.secondary'}
				>
					{difference === 0 ? 'Sin diferencia' : formatCashAmount(difference)}
				</Typography>
			);
		}
	},
	{
		...AMOUNT_COLUMN,
		headerName: 'Transf. / tarjeta',
		field: 'nonCashAmount',
		renderCell: ({ value }) => (
			<Typography
				variant="body2"
				color="text.secondary"
			>
				{formatCashAmount(value as number)}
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
