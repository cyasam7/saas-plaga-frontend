import { useCallback, useMemo } from 'react';

import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';

const CASH_CLOSING_FILTER_KEYS = ['dateFrom', 'dateTo', 'status', 'fumigatorId', 'companyBranchId'] as const;

type CashClosingFilterKey = (typeof CASH_CLOSING_FILTER_KEYS)[number];

export interface ICashClosingsFilters {
	/** ISO, inicio del día elegido. */
	dateFrom: string | null;
	/** ISO, fin del día elegido. */
	dateTo: string | null;
	status: ECashClosingStatus | null;
	/** Cadena vacía = todos. */
	fumigatorId: string;
	/** Cadena vacía = todas. */
	companyBranchId: string;
}

interface IUseCashClosingsFilters {
	filters: ICashClosingsFilters;
	hasActiveFilters: boolean;
	setFilter: <K extends keyof ICashClosingsFilters>(key: K, value: ICashClosingsFilters[K]) => void;
	clearFilters: () => void;
}

/** Filtros de la página de cortes, guardados en la URL; los valores inválidos se descartan. */
export function useCashClosingsFilters(): IUseCashClosingsFilters {
	const { filters: filterParams, setFilters, clearFilters, hasActiveFilters } =
		useFilterParams(CASH_CLOSING_FILTER_KEYS);

	const filters = useMemo<ICashClosingsFilters>(() => {
		const isValidStatus = Object.values(ECashClosingStatus).includes(filterParams.status as ECashClosingStatus);

		return {
			dateFrom: filterParams.dateFrom || null,
			dateTo: filterParams.dateTo || null,
			status: isValidStatus ? (filterParams.status as ECashClosingStatus) : null,
			fumigatorId: filterParams.fumigatorId,
			companyBranchId: filterParams.companyBranchId
		};
	}, [filterParams]);

	const setFilter = useCallback<IUseCashClosingsFilters['setFilter']>(
		(key, value) => {
			setFilters({ [key as CashClosingFilterKey]: value ?? '' });
		},
		[setFilters]
	);

	return { filters, hasActiveFilters, setFilter, clearFilters };
}

export default useCashClosingsFilters;
