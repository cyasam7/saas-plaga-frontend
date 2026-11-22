import { useEffect } from 'react';
import { MenuItem } from '@mui/material';
import { StorefrontOutlined } from '@mui/icons-material';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import FormSection from 'app/shared/components/FormSection/FormSection';
import { useQueryCompanyBranches } from 'src/app/requests/company-branches/useQueryCompanyBranches';
import { IFormOrderProps } from './FormOrderProps';

/** Solo la ve un admin: un coordinador crea siempre en su propia sucursal (la pone el API). */
function FormOrderCompanyBranch(props: IFormOrderProps) {
	const { formHandler, disabled } = props;

	const { data: companyBranches = [] } = useQueryCompanyBranches({ search: '' });

	const selectedCompanyBranchId = formHandler.watch('companyBranchId');
	const mainCompanyBranchId = companyBranches.find((companyBranch) => companyBranch.isMain)?.id ?? '';

	// Arranca en la matriz; se puede cambiar antes de guardar.
	useEffect(() => {
		if (!selectedCompanyBranchId && mainCompanyBranchId) {
			formHandler.setValue('companyBranchId', mainCompanyBranchId);
		}
	}, [selectedCompanyBranchId, mainCompanyBranchId, formHandler]);

	return (
		<FormSection
			icon={<StorefrontOutlined fontSize="small" />}
			title="Sucursal"
			description="Sucursal de la empresa que atiende la orden."
		>
			<TextFieldForm
				name="companyBranchId"
				control={formHandler.control}
				label="Sucursal"
				size="small"
				fullWidth
				select
				required
				disabled={disabled}
			>
				{companyBranches.map((companyBranch) => (
					<MenuItem
						key={companyBranch.id}
						value={companyBranch.id}
					>
						{companyBranch.name}
					</MenuItem>
				))}
			</TextFieldForm>
		</FormSection>
	);
}

export default FormOrderCompanyBranch;
