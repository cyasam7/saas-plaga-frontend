import { useState } from 'react';
import { Button } from '@mui/material';
import { Add } from '@mui/icons-material';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import SearchField from 'app/shared/components/SearchField/SearchField';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import useDebounce from 'src/app/shared/hooks/useDebounce';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { companyBranchKeys } from 'src/app/requests/company-branches/keys';
import {
	ICompanyBranchesResponse,
	useQueryCompanyBranches
} from 'src/app/requests/company-branches/useQueryCompanyBranches';
import { useMutationDeleteCompanyBranch } from 'src/app/requests/company-branches/useMutationDeleteCompanyBranch';

import CompanyBranchDialog from './components/CompanyBranchDialog/CompanyBranchDialog';
import CompanyBranchesTable from './components/CompanyBranchesTable/CompanyBranchesTable';

const COMPANY_BRANCH_FILTER_KEYS = ['search'] as const;
const SEARCH_DEBOUNCE_MS = 400;

function CompanyBranches() {
	const { openDialog } = useGlobalDialog();
	const { invalidate } = useQueryInvalidator();
	const { filters, setFilters } = useFilterParams(COMPANY_BRANCH_FILTER_KEYS);
	const [isCompanyBranchDialogOpen, setIsCompanyBranchDialogOpen] = useState(false);
	// Vacío = alta de sucursal; con id = edición.
	const [editingCompanyBranchId, setEditingCompanyBranchId] = useState('');

	const { debounceValue: debouncedSearch } = useDebounce(filters.search, SEARCH_DEBOUNCE_MS);
	const search = (debouncedSearch ?? filters.search).trim();

	const { data: companyBranches = [], isLoading } = useQueryCompanyBranches({ search });
	const { mutateAsync: deleteCompanyBranch } = useMutationDeleteCompanyBranch();

	function handleOpenCompanyBranchDialog(companyBranchId: string) {
		setEditingCompanyBranchId(companyBranchId);
		setIsCompanyBranchDialogOpen(true);
	}

	function handleCloseCompanyBranchDialog() {
		setIsCompanyBranchDialogOpen(false);
		setEditingCompanyBranchId('');
	}

	function handleDeleteCompanyBranch(companyBranch: ICompanyBranchesResponse[number]) {
		openDialog({
			title: 'Eliminar sucursal',
			text: `¿Seguro que deseas eliminar la sucursal ${companyBranch.name}? Esta acción no se puede deshacer.`,
			onAccept: async () => {
				await deleteCompanyBranch({ companyBranchId: companyBranch.id });
				invalidate(companyBranchKeys.lists());
				displayToast({
					message: 'Sucursal eliminada correctamente',
					anchorOrigin: { horizontal: 'right', vertical: 'top' },
					variant: 'success'
				});
			}
		});
	}

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Sucursales"
					subtitle="Gestiona las sucursales de tu empresa"
					actions={
						<Button
							variant="contained"
							color="primary"
							size="large"
							startIcon={<Add />}
							onClick={() => handleOpenCompanyBranchDialog('')}
							sx={{ fontWeight: 600 }}
						>
							Nueva sucursal
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
					<CompanyBranchDialog
						open={isCompanyBranchDialogOpen}
						companyBranchId={editingCompanyBranchId}
						onClose={handleCloseCompanyBranchDialog}
					/>
					<CompanyBranchesTable
						filters={
							<SearchField
								placeholder="Buscar por nombre o dirección"
								ariaLabel="Buscar sucursales"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 }, mb: 2 }}
							/>
						}
						companyBranches={companyBranches}
						isLoading={isLoading}
						hasSearch={Boolean(search)}
						onEditCompanyBranch={handleOpenCompanyBranchDialog}
						onDeleteCompanyBranch={handleDeleteCompanyBranch}
					/>
				</div>
			}
		/>
	);
}

export default CompanyBranches;
