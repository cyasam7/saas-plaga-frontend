import { Box } from '@mui/material';
import { FormOrderProps } from './FormOrderProps';
import FormOrderClientStep from './FormOrderClientStep';
import FormOrderScheduleStep from './FormOrderScheduleStep';

function FormOrder(props: FormOrderProps) {
	const { formHandler, disabled, canSelectCompanyBranch, activeStep } = props;

	return (
		<>
			{/* Both steps stay mounted (only hidden) so going back keeps what was picked, e.g. the business location. */}
			<Box hidden={activeStep !== 0}>
				<FormOrderClientStep
					formHandler={formHandler}
					disabled={disabled}
					canSelectCompanyBranch={canSelectCompanyBranch}
				/>
			</Box>
			<Box hidden={activeStep !== 1}>
				<FormOrderScheduleStep
					formHandler={formHandler}
					disabled={disabled}
				/>
			</Box>
		</>
	);
}

export default FormOrder;
