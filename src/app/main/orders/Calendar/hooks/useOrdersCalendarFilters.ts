import { useCallback, useMemo } from 'react';
import dayjs, { Dayjs } from 'dayjs';

import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import { IOrdersCalendarPayload } from 'src/app/requests/orders/useQueryOrdersCalendar';
import { EStatusOrder } from 'src/app/requests/orders/types';

import { OPERATIONAL_STATUSES } from '../../utils';

const CALENDAR_FILTER_KEYS = ['week', 'fumigatorId', 'status', 'companyBranchId'] as const;
const WEEK_PARAM_FORMAT = 'YYYY-MM-DD';
const WEEK_PARAM_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

interface IUseOrdersCalendarFilters {
	/** Lunes de la semana visible (el locale `es` empieza la semana en lunes). */
	weekStart: Dayjs;
	/** Cadena vacía = todos los fumigadores. */
	fumigatorId: string;
	/** Vacío = todos los estatus del calendario (creada, asignada y pasada). */
	statuses: EStatusOrder[];
	/** Cadena vacía = todas las sucursales. */
	companyBranchId: string;
	query: IOrdersCalendarPayload;
	/** Mueve la semana visible; la semana actual no se escribe en la URL. */
	setWeekStart: (weekStart: Dayjs) => void;
	setFumigatorId: (fumigatorId: string) => void;
	setStatuses: (statuses: EStatusOrder[]) => void;
	setCompanyBranchId: (companyBranchId: string) => void;
}

/** `?week=` ausente o inválido cae en la semana actual. */
function parseWeekStart(weekParam: string): Dayjs {
	const weekDay = WEEK_PARAM_PATTERN.test(weekParam) ? dayjs(weekParam) : dayjs();
	return (weekDay.isValid() ? weekDay : dayjs()).startOf('week');
}

export function useOrdersCalendarFilters(): IUseOrdersCalendarFilters {
	const { filters, setFilters } = useFilterParams(CALENDAR_FILTER_KEYS);
	const weekStart = useMemo(() => parseWeekStart(filters.week), [filters.week]);
	// `?status=` es una lista separada por coma; se descartan los estatus que el calendario no filtra.
	const statuses = useMemo(
		() =>
			filters.status
				.split(',')
				.filter((statusValue): statusValue is EStatusOrder => OPERATIONAL_STATUSES.includes(statusValue as EStatusOrder)),
		[filters.status]
	);

	const setWeekStart = useCallback(
		(nextWeekStart: Dayjs) => {
			const isCurrentWeek = nextWeekStart.isSame(dayjs().startOf('week'), 'day');
			setFilters({ week: isCurrentWeek ? '' : nextWeekStart.format(WEEK_PARAM_FORMAT) });
		},
		[setFilters]
	);

	const setFumigatorId = useCallback((fumigatorId: string) => setFilters({ fumigatorId }), [setFilters]);
	const setCompanyBranchId = useCallback(
		(companyBranchId: string) => setFilters({ companyBranchId }),
		[setFilters]
	);
	const setStatuses = useCallback(
		(nextStatuses: EStatusOrder[]) => setFilters({ status: nextStatuses.join(',') }),
		[setFilters]
	);

	const query = useMemo<IOrdersCalendarPayload>(
		() => ({
			weekStart: weekStart.format(WEEK_PARAM_FORMAT),
			...(filters.fumigatorId ? { fumigatorId: filters.fumigatorId } : {}),
			...(statuses.length ? { status: statuses } : {}),
			...(filters.companyBranchId ? { companyBranchId: filters.companyBranchId } : {})
		}),
		[weekStart, filters.fumigatorId, statuses, filters.companyBranchId]
	);

	return {
		weekStart,
		fumigatorId: filters.fumigatorId,
		statuses,
		companyBranchId: filters.companyBranchId,
		query,
		setWeekStart,
		setFumigatorId,
		setStatuses,
		setCompanyBranchId
	};
}

export default useOrdersCalendarFilters;
