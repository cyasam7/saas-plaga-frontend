import { useCallback, useMemo } from 'react';
import dayjs, { Dayjs } from 'dayjs';

import useFilterParams from 'src/app/shared/hooks/useFilterParams';

import { ESalesPeriod } from '../types';

const SALES_DASHBOARD_FILTER_KEYS = ['period', 'anchor', 'dateFrom', 'dateTo', 'companyBranchId'] as const;
const ANCHOR_FORMAT = 'YYYY-MM-DD';

type NavigablePeriod = Exclude<ESalesPeriod, ESalesPeriod.CUSTOM>;

export interface ISalesDashboardFilters {
	period: ESalesPeriod;
	/** ISO, inicio del periodo; en `custom` lo elige el usuario. */
	dateFrom: string | null;
	/** ISO, fin del periodo. */
	dateTo: string | null;
	/** Si el periodo mostrado es el que contiene hoy (sin `anchor` en la URL). */
	isCurrentPeriod: boolean;
	/** Cadena vacía = todas. */
	companyBranchId: string;
}

interface IUseSalesDashboardFilters {
	filters: ISalesDashboardFilters;
	setPeriod: (period: ESalesPeriod) => void;
	goToAdjacentPeriod: (direction: -1 | 1) => void;
	goToCurrentPeriod: () => void;
	setCustomDate: (key: 'dateFrom' | 'dateTo', value: string | null) => void;
	setCompanyBranchId: (companyBranchId: string) => void;
}

const PERIOD_UNIT: Record<NavigablePeriod, 'day' | 'week' | 'month' | 'year'> = {
	[ESalesPeriod.DAY]: 'day',
	[ESalesPeriod.WEEK]: 'week',
	[ESalesPeriod.MONTH]: 'month',
	[ESalesPeriod.YEAR]: 'year'
};

// Semanas de lunes a domingo, sin depender del locale de dayjs.
function getPeriodStart(period: NavigablePeriod, anchorDate: Dayjs): Dayjs {
	if (period === ESalesPeriod.WEEK) return anchorDate.subtract((anchorDate.day() + 6) % 7, 'day').startOf('day');
	return anchorDate.startOf(PERIOD_UNIT[period]);
}

function parseAnchorDate(anchorText: string): Dayjs | null {
	return /^\d{4}-\d{2}-\d{2}$/.test(anchorText) && dayjs(anchorText).isValid() ? dayjs(anchorText) : null;
}

function getPeriodRange(period: NavigablePeriod, anchorDate: Dayjs): { dateFrom: string; dateTo: string } {
	const periodStart = getPeriodStart(period, anchorDate);
	const periodEnd = periodStart.add(1, PERIOD_UNIT[period]).subtract(1, 'millisecond');
	return { dateFrom: periodStart.toISOString(), dateTo: periodEnd.toISOString() };
}

/**
 * Periodo y sucursal del tablero de ventas, guardados en la URL. Día, semana, mes y año se recorren con `anchor`
 * (una fecha dentro del periodo; sin ella, hoy); sin periodo válido cae en el mes actual.
 */
export function useSalesDashboardFilters(): IUseSalesDashboardFilters {
	const { filters: filterParams, setFilters } = useFilterParams(SALES_DASHBOARD_FILTER_KEYS);

	const isValidPeriod = Object.values(ESalesPeriod).includes(filterParams.period as ESalesPeriod);
	const period = isValidPeriod ? (filterParams.period as ESalesPeriod) : ESalesPeriod.MONTH;

	const filters = useMemo<ISalesDashboardFilters>(() => {
		if (period === ESalesPeriod.CUSTOM) {
			return {
				period,
				dateFrom: filterParams.dateFrom || null,
				dateTo: filterParams.dateTo || null,
				isCurrentPeriod: false,
				companyBranchId: filterParams.companyBranchId
			};
		}

		const anchorDate = parseAnchorDate(filterParams.anchor);

		return {
			period,
			...getPeriodRange(period, anchorDate ?? dayjs()),
			isCurrentPeriod: !anchorDate,
			companyBranchId: filterParams.companyBranchId
		};
	}, [period, filterParams]);

	const setPeriod = useCallback(
		(nextPeriod: ESalesPeriod) => {
			if (nextPeriod === ESalesPeriod.CUSTOM) {
				// Al pasar a personalizado se parte del rango que se estaba viendo.
				setFilters({ period: nextPeriod, anchor: '', dateFrom: filters.dateFrom ?? '', dateTo: filters.dateTo ?? '' });
				return;
			}
			setFilters({ period: nextPeriod === ESalesPeriod.MONTH ? '' : nextPeriod, anchor: '', dateFrom: '', dateTo: '' });
		},
		[filters.dateFrom, filters.dateTo, setFilters]
	);

	const goToAdjacentPeriod = useCallback(
		(direction: -1 | 1) => {
			if (period === ESalesPeriod.CUSTOM) return;
			const nextAnchorDate = (parseAnchorDate(filterParams.anchor) ?? dayjs()).add(direction, PERIOD_UNIT[period]);
			const isCurrent = getPeriodStart(period, nextAnchorDate).isSame(getPeriodStart(period, dayjs()), 'day');
			setFilters({ anchor: isCurrent ? '' : nextAnchorDate.format(ANCHOR_FORMAT) });
		},
		[filterParams.anchor, period, setFilters]
	);

	const goToCurrentPeriod = useCallback(() => setFilters({ anchor: '' }), [setFilters]);

	const setCustomDate = useCallback<IUseSalesDashboardFilters['setCustomDate']>(
		(key, value) => setFilters({ [key]: value ?? '' }),
		[setFilters]
	);

	const setCompanyBranchId = useCallback(
		(companyBranchId: string) => setFilters({ companyBranchId }),
		[setFilters]
	);

	return { filters, setPeriod, goToAdjacentPeriod, goToCurrentPeriod, setCustomDate, setCompanyBranchId };
}

export default useSalesDashboardFilters;
