import { MenuItem, TextField } from '@mui/material';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';
import { useQueryCompanyBranches } from 'src/app/requests/company-branches/useQueryCompanyBranches';

interface CompanyBranchFilterProps {
	/** Cadena vacía = todas las sucursales. */
	value: string;
	onChange: (companyBranchId: string) => void;
	fullWidth?: boolean;
}

const ALL_COMPANY_BRANCHES = '';
/** Roles del template (`toTemplateRole`): 'admin' = Super Admin, 'staff' = Administrador. */
const ROLES_FILTERING_BY_COMPANY_BRANCH = ['admin', 'staff'];

/** Solo los administradores filtran por sucursal; un coordinador ya ve únicamente la suya (lo aplica el API). */
export function CompanyBranchFilter({ value, onChange, fullWidth }: CompanyBranchFilterProps) {
	const canFilterByCompanyBranch = ROLES_FILTERING_BY_COMPANY_BRANCH.includes(useAuth().user.role as string);
	const { data: companyBranches = [], isLoading } = useQueryCompanyBranches({ search: '' }, canFilterByCompanyBranch);

	if (!canFilterByCompanyBranch) return null;

	return (
		<TextField
			select
			size="small"
			label="Sucursal"
			value={value}
			disabled={isLoading}
			onChange={(event) => onChange(event.target.value)}
			sx={{ minWidth: 180 }}
			fullWidth={fullWidth}
		>
			<MenuItem value={ALL_COMPANY_BRANCHES}>Todas</MenuItem>
			{companyBranches.map((companyBranch) => (
				<MenuItem
					key={companyBranch.id}
					value={companyBranch.id}
				>
					{companyBranch.name}
				</MenuItem>
			))}
		</TextField>
	);
}

export default CompanyBranchFilter;
