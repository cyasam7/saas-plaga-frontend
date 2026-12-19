import React from 'react';
import { Tab, Tabs } from '@mui/material';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import PageContentCard from 'app/shared/components/PageContentCard/PageContentCard';
import useTabParam from 'src/app/shared/hooks/useTabParam';
import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';
import { useQueryCashClosingsDatagrid } from 'src/app/requests/cash-closing/useQueryCashClosingsDatagrid';

import CashClosingsFilters from './components/CashClosingsFilters';
import CashClosingsTab from './components/CashClosingsTab';
import PendingCashTab from './components/PendingCashTab';
import CompanyBranchFilter from '../orders/components/HeaderFilters/CompanyBranchFilter';
import useCashClosingsFilters from './hooks/useCashClosingsFilters';

const CASH_CLOSING_TABS = ['closings', 'pending'] as const;

/** Cortes de caja: los que enviaron los técnicos (para confirmarlos) y quién aún debe uno. */
function CashClosings() {
	const [activeTab, setActiveTab] = useTabParam(CASH_CLOSING_TABS);
	const { filters, hasActiveFilters, setFilter, clearFilters } = useCashClosingsFilters();
	// Solo se usa el total: cuántos cortes esperan que la oficina los confirme.
	const { data: awaitingConfirmationPage } = useQueryCashClosingsDatagrid({
		take: 1,
		status: ECashClosingStatus.SUBMITTED,
		companyBranchId: filters.companyBranchId || undefined
	});
	const awaitingConfirmationCount = awaitingConfirmationPage?.pages[0]?.meta.itemCount ?? 0;

	function handleTabChange(_event: React.SyntheticEvent, tabIndex: number): void {
		setActiveTab(CASH_CLOSING_TABS[tabIndex]);
	}

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Cortes de caja"
					subtitle="Revisa el efectivo que entregan los técnicos y confirma lo que recibiste"
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-full gap-16">
					<Tabs
						value={CASH_CLOSING_TABS.indexOf(activeTab)}
						onChange={handleTabChange}
						aria-label="Cortes de caja"
					>
						<Tab
							label={awaitingConfirmationCount > 0 ? `Cortes · ${awaitingConfirmationCount} por confirmar` : 'Cortes'}
						/>
						<Tab label="Técnicos sin corte" />
					</Tabs>

					{activeTab === 'closings' ? (
						<PageContentCard
							filters={
								<CashClosingsFilters
									filters={filters}
									hasActiveFilters={hasActiveFilters}
									onFilterChange={setFilter}
									onClear={clearFilters}
								/>
							}
							sx={{ flex: 1 }}
						>
							<CashClosingsTab filters={filters} />
						</PageContentCard>
					) : (
						<PageContentCard
							filters={
								<CompanyBranchFilter
									value={filters.companyBranchId}
									onChange={(companyBranchId) => setFilter('companyBranchId', companyBranchId)}
								/>
							}
							sx={{ flex: 1 }}
						>
							<PendingCashTab companyBranchId={filters.companyBranchId} />
						</PageContentCard>
					)}
				</div>
			}
		/>
	);
}

export default CashClosings;
