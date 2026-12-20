import { IconButton, Tooltip } from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';

interface MetricInfoTooltipProps {
	metricName: string;
	meaning: string;
}

function MetricInfoTooltip({ metricName, meaning }: MetricInfoTooltipProps) {
	return (
		<Tooltip
			title={meaning}
			arrow
			enterTouchDelay={0}
		>
			<IconButton
				size="small"
				aria-label={`¿Qué es ${metricName}?`}
				sx={{ p: 0.25, color: 'text.disabled' }}
			>
				<InfoOutlined sx={{ fontSize: 18 }} />
			</IconButton>
		</Tooltip>
	);
}

export default MetricInfoTooltip;
