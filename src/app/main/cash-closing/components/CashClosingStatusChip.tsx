import { Box } from '@mui/material';

import { ECashClosingStatus } from 'src/app/requests/cash-closing/types';

import { statusToneColors } from '../../orders/utils';
import { CASH_CLOSING_STATUS_LABEL } from '../utils';

export interface CashClosingStatusChipProps {
	status: ECashClosingStatus;
}

/** Mismo estilo que `ChipOrder`: por confirmar en ámbar (pide acción), confirmado en verde. */
function CashClosingStatusChip({ status }: CashClosingStatusChipProps) {
	const toneColors = statusToneColors[status === ECashClosingStatus.CONFIRMED ? 'success' : 'warning'];

	return (
		<Box
			component="span"
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: '6px',
				px: '12px',
				py: '4px',
				borderRadius: '999px',
				fontSize: 13,
				fontWeight: 600,
				lineHeight: 1.3,
				whiteSpace: 'nowrap',
				bgcolor: toneColors.background,
				color: toneColors.text
			}}
		>
			<Box
				component="span"
				sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: toneColors.dot }}
			/>
			{CASH_CLOSING_STATUS_LABEL[status]}
		</Box>
	);
}

export default CashClosingStatusChip;
