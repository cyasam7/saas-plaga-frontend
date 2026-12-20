import { Button, IconButton, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs, { Dayjs } from 'dayjs';

import CompanyBranchFilter from 'src/app/main/orders/components/HeaderFilters/CompanyBranchFilter';

import { ISalesDashboardFilters } from '../hooks/useSalesDashboardFilters';
import { ESalesPeriod } from '../types';

interface IPeriodOption {
  label: string;
  unit: string;
  currentLabel: string;
}

const PERIOD_OPTION: Record<ESalesPeriod, IPeriodOption> = {
  [ESalesPeriod.DAY]: { label: 'Día', unit: 'Día', currentLabel: 'Hoy' },
  [ESalesPeriod.WEEK]: { label: 'Semana', unit: 'Semana', currentLabel: 'Esta semana' },
  [ESalesPeriod.MONTH]: { label: 'Mes', unit: 'Mes', currentLabel: 'Este mes' },
  [ESalesPeriod.YEAR]: { label: 'Año', unit: 'Año', currentLabel: 'Este año' },
  [ESalesPeriod.CUSTOM]: { label: 'Personalizado', unit: '', currentLabel: '' }
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "sáb 19 dic 2026", "14 – 20 dic 2026", "Diciembre 2026" o "2026". */
function formatPeriodLabel(period: ESalesPeriod, dateFrom: string, dateTo: string): string {
  const periodStart = dayjs(dateFrom);
  const periodEnd = dayjs(dateTo);

  if (period === ESalesPeriod.DAY) return periodStart.format('ddd D MMM YYYY');
  if (period === ESalesPeriod.MONTH) return capitalize(periodStart.format('MMMM YYYY'));
  if (period === ESalesPeriod.YEAR) return periodStart.format('YYYY');
  if (!periodStart.isSame(periodEnd, 'year'))
    return `${periodStart.format('D MMM YYYY')} – ${periodEnd.format('D MMM YYYY')}`;
  if (!periodStart.isSame(periodEnd, 'month'))
    return `${periodStart.format('D MMM')} – ${periodEnd.format('D MMM YYYY')}`;
  return `${periodStart.format('D')} – ${periodEnd.format('D MMM YYYY')}`;
}

interface SalesDashboardFiltersProps {
  filters: ISalesDashboardFilters;
  onPeriodChange: (period: ESalesPeriod) => void;
  onAdjacentPeriod: (direction: -1 | 1) => void;
  onCurrentPeriod: () => void;
  onCustomDateChange: (key: 'dateFrom' | 'dateTo', value: string | null) => void;
  onCompanyBranchChange: (companyBranchId: string) => void;
}

function SalesDashboardFilters({
  filters,
  onPeriodChange,
  onAdjacentPeriod,
  onCurrentPeriod,
  onCustomDateChange,
  onCompanyBranchChange
}: SalesDashboardFiltersProps) {
  const periodOption = PERIOD_OPTION[filters.period];
  const isCustom = filters.period === ESalesPeriod.CUSTOM;

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', md: 'center' }}
      justifyContent="space-between"
      flexWrap="wrap"
      useFlexGap
    >
      {isCustom ? (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
        >
          <DatePicker
            label="Desde"
            value={filters.dateFrom ? dayjs(filters.dateFrom) : null}
            maxDate={filters.dateTo ? dayjs(filters.dateTo) : undefined}
            onChange={(value: Dayjs | null) =>
              onCustomDateChange('dateFrom', value?.isValid() ? value.startOf('day').toISOString() : null)
            }
            slotProps={{ textField: { size: 'small', variant: 'filled' } }}
          />
          <DatePicker
            label="Hasta"
            value={filters.dateTo ? dayjs(filters.dateTo) : null}
            minDate={filters.dateFrom ? dayjs(filters.dateFrom) : undefined}
            onChange={(value: Dayjs | null) =>
              onCustomDateChange('dateTo', value?.isValid() ? value.endOf('day').toISOString() : null)
            }
            slotProps={{ textField: { size: 'small', variant: 'filled' } }}
          />
        </Stack>
      ) : (
        filters.dateFrom &&
        filters.dateTo && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
          >
            <IconButton
              onClick={() => onAdjacentPeriod(-1)}
              aria-label={`${periodOption.unit} anterior`}
              sx={{ border: 1, borderColor: 'divider', borderRadius: 2, backgroundColor: 'background.paper' }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              aria-live="polite"
              sx={{ minWidth: 180, textAlign: 'center', whiteSpace: 'nowrap' }}
            >
              {formatPeriodLabel(filters.period, filters.dateFrom, filters.dateTo)}
            </Typography>
            <IconButton
              onClick={() => onAdjacentPeriod(1)}
              aria-label={`${periodOption.unit} siguiente`}
              sx={{ border: 1, borderColor: 'divider', borderRadius: 2, backgroundColor: 'background.paper' }}
            >
              <ChevronRightIcon />
            </IconButton>
            {!filters.isCurrentPeriod && (
              <Button
                variant="text"
                onClick={onCurrentPeriod}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {periodOption.currentLabel}
              </Button>
            )}
          </Stack>
        )
      )}

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', md: 'center' }}
        flexWrap="wrap"
        useFlexGap
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          color="primary"
          value={filters.period}
          onChange={(_event, period: ESalesPeriod | null) => period && onPeriodChange(period)}
          aria-label="Periodo"
          sx={{ backgroundColor: 'background.paper', flexWrap: 'wrap' }}
        >
          {Object.values(ESalesPeriod).map((period) => (
            <ToggleButton
              key={period}
              value={period}
              sx={{ px: 1.5, textTransform: 'none' }}
            >
              {PERIOD_OPTION[period].label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <CompanyBranchFilter
          value={filters.companyBranchId}
          onChange={onCompanyBranchChange}
        />
      </Stack>
    </Stack>
  );
}

export default SalesDashboardFilters;
