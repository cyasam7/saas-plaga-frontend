import { useEffect, useMemo, useRef } from 'react';

import {
	ICashClosingsDatagridResponse,
	useQueryCashClosingsDatagrid
} from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';

import { ICashClosingsFilters } from './useCashClosingsFilters';

const CASH_CLOSINGS_PAGE_SIZE = 20;

interface IUseCashClosings {
	rows: ICashClosingsDatagridResponse['data'];
	totalCount: number;
	isLoading: boolean;
	isFetchingNextPage: boolean;
	hasNextPage: boolean;
	/** Colocar al final de la lista: al entrar al viewport dispara la siguiente página. */
	sentinelRef: React.RefObject<HTMLDivElement>;
}

/** Cortes paginados con scroll infinito (mismo patrón que el historial de órdenes). */
export function useCashClosings(filters: ICashClosingsFilters): IUseCashClosings {
	const sentinelRef = useRef<HTMLDivElement>(null);

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useQueryCashClosingsDatagrid({
		take: CASH_CLOSINGS_PAGE_SIZE,
		dateFrom: filters.dateFrom ?? undefined,
		dateTo: filters.dateTo ?? undefined,
		status: filters.status ?? undefined,
		fumigatorId: filters.fumigatorId || undefined,
		companyBranchId: filters.companyBranchId || undefined
	});

	const rows = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
	const totalCount = data?.pages[0]?.meta.itemCount ?? 0;

	useEffect(() => {
		const sentinel = sentinelRef.current;

		if (!sentinel || !hasNextPage) return undefined;

		const observer = new IntersectionObserver((entries) => {
			if (entries[0].isIntersecting) {
				void fetchNextPage();
			}
		});

		observer.observe(sentinel);

		return () => observer.disconnect();
	}, [hasNextPage, fetchNextPage, rows.length]);

	return { rows, totalCount, isLoading, isFetchingNextPage, hasNextPage: Boolean(hasNextPage), sentinelRef };
}

export default useCashClosings;
