import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs, { Dayjs } from 'dayjs';

import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';

import CompanyBranchFilter from '../../orders/components/HeaderFilters/CompanyBranchFilter';
import FumigatorFilter from '../../orders/components/HeaderFilters/FumigatorFilter';
import { ICashClosingsFilters } from '../hooks/useCashClosingsFilters';
import { CASH_CLOSING_STATUS_LABEL } from '../utils';

export interface CashClosingsFiltersProps {
	filters: ICashClosingsFilters;
	hasActiveFilters: boolean;
	onFilterChange: <K extends keyof ICashClosingsFilters>(key: K, value: ICashClosingsFilters[K]) => void;
	onClear: () => void;
}

function CashClosingsFilters({ filters, hasActiveFilters, onFilterChange, onClear }: CashClosingsFiltersProps) {
	return (
		<Stack
			direction={{ xs: 'column', md: 'row' }}
			spacing={1.5}
			alignItems={{ xs: 'stretch', md: 'center' }}
			flexWrap="wrap"
			useFlexGap
		>
			<DatePicker
				label="Enviados desde"
				value={filters.dateFrom ? dayjs(filters.dateFrom) : null}
				onChange={(value: Dayjs | null) =>
					onFilterChange('dateFrom', value?.isValid() ? value.startOf('day').toISOString() : null)
				}
				slotProps={{ textField: { size: 'small', variant: 'filled' }, field: { clearable: true } }}
			/>

			<DatePicker
				label="Hasta"
				value={filters.dateTo ? dayjs(filters.dateTo) : null}
				minDate={filters.dateFrom ? dayjs(filters.dateFrom) : undefined}
				// Fin del día: "hasta el 2 de diciembre" incluye los cortes enviados ese día.
				onChange={(value: Dayjs | null) =>
					onFilterChange('dateTo', value?.isValid() ? value.endOf('day').toISOString() : null)
				}
				slotProps={{ textField: { size: 'small', variant: 'filled' }, field: { clearable: true } }}
			/>

			<TextField
				select
				label="Estado"
				size="small"
				variant="filled"
				value={filters.status ?? ''}
				onChange={(event) => onFilterChange('status', (event.target.value || null) as ECashClosingStatus | null)}
				sx={{ minWidth: 170 }}
			>
				<MenuItem value="">Todos</MenuItem>
				{Object.values(ECashClosingStatus).map((status) => (
					<MenuItem
						key={status}
						value={status}
					>
						{CASH_CLOSING_STATUS_LABEL[status]}
					</MenuItem>
				))}
			</TextField>

			<FumigatorFilter
				value={filters.fumigatorId}
				onChange={(fumigatorId) => onFilterChange('fumigatorId', fumigatorId)}
			/>

			<CompanyBranchFilter
				value={filters.companyBranchId}
				onChange={(companyBranchId) => onFilterChange('companyBranchId', companyBranchId)}
			/>

			<Button
				variant="text"
				color="inherit"
				disabled={!hasActiveFilters}
				onClick={onClear}
				sx={{ flexShrink: 0 }}
			>
				Limpiar filtros
			</Button>
		</Stack>
	);
}

export default CashClosingsFilters;
