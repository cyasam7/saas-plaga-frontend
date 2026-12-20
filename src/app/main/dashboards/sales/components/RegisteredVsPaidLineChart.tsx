import { ReactNode } from 'react';
import { Box, Paper, Stack, Tooltip, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { ISalesDashboardResponse } from 'src/app/requests/dashboards/useQuerySalesDashboard';
import MetricInfoTooltip from './MetricInfoTooltip';

const CHART_HEIGHT = 200;
const Y_AXIS_INTERVALS = 4;
const MAX_VISIBLE_X_LABELS = 12;

const BUCKET_LABEL_FORMAT: Record<ISalesDashboardResponse['amountTimeline']['granularity'], string> = {
	hour: 'HH:00',
	day: 'D MMM',
	month: 'MMM YYYY'
};

const GRANULARITY_TITLE: Record<ISalesDashboardResponse['amountTimeline']['granularity'], string> = {
	hour: 'por hora',
	day: 'por día',
	month: 'por mes'
};

// Tope del eje Y redondeado a 1, 2 o 5 × 10ⁿ para que las marcas sean números limpios.
function getAxisMax(highestValue: number): number {
	if (highestValue <= 0) return Y_AXIS_INTERVALS;
	const magnitude = 10 ** Math.floor(Math.log10(highestValue));
	const niceStep = [1, 2, 5, 10].find((step) => step * magnitude >= highestValue) ?? 10;
	return niceStep * magnitude;
}

interface ILineSeries {
	label: string;
	color: string;
	isDashed: boolean;
	values: number[];
}

interface RegisteredVsPaidLineChartProps {
	title: string;
	meaning: string;
	metricSelector: ReactNode;
	timeline: ISalesDashboardResponse['amountTimeline'];
	registeredLabel: string;
	paidLabel: string;
	/** Color CSS ya resuelto (no una ruta del tema): lo usa el trazo SVG. */
	registeredColor: string;
	paidColor: string;
	formatValue: (value: number) => string;
}

function RegisteredVsPaidLineChart({
	title,
	meaning,
	metricSelector,
	timeline,
	registeredLabel,
	paidLabel,
	registeredColor,
	paidColor,
	formatValue,
}: RegisteredVsPaidLineChartProps) {
	const { granularity, buckets } = timeline;
	const registeredValues = buckets.map((bucket) => bucket.registered);
	const paidValues = buckets.map((bucket) => bucket.paid);
	const lineSeries: ILineSeries[] = [
		{ label: registeredLabel, color: registeredColor, isDashed: false, values: registeredValues },
		{ label: paidLabel, color: paidColor, isDashed: true, values: paidValues }
	];
	const axisMax = getAxisMax(Math.max(...registeredValues, ...paidValues, 0));
	const axisTicks = Array.from({ length: Y_AXIS_INTERVALS + 1 }, (_tick, tickIndex) =>
		(axisMax / Y_AXIS_INTERVALS) * (Y_AXIS_INTERVALS - tickIndex)
	);
	const labelEvery = Math.ceil(buckets.length / MAX_VISIBLE_X_LABELS);
	const getXPercent = (bucketIndex: number) =>
		buckets.length === 1 ? 50 : 2 + (bucketIndex / (buckets.length - 1)) * 96;
	const getYPercent = (value: number) => (value / axisMax) * 100;
	const formatBucketDate = (startDate: string) => dayjs(startDate).format(BUCKET_LABEL_FORMAT[granularity]);

	return (
		<Paper
			elevation={0}
			sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2.5, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}
		>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="center"
				flexWrap="wrap"
				gap={1}
			>
				<Stack
					direction="row"
					alignItems="center"
					spacing={0.5}
				>
					<Typography
						variant="subtitle1"
						fontWeight={600}
					>
						{title} {GRANULARITY_TITLE[granularity]}
					</Typography>
					<MetricInfoTooltip
						metricName={title}
						meaning={meaning}
					/>
				</Stack>
				<Stack
					direction="row"
					alignItems="center"
					flexWrap="wrap"
					useFlexGap
					spacing={2}
				>
					<Stack
						direction="row"
						spacing={2}
					>
						{lineSeries.map((series) => (
							<Stack
								key={series.label}
								direction="row"
								spacing={0.75}
								alignItems="center"
							>
								<Box
									sx={{
										width: 16,
										borderTop: 3,
										borderTopStyle: series.isDashed ? 'dashed' : 'solid',
										borderColor: series.color
									}}
								/>
								<Typography
									variant="caption"
									color="text.secondary"
								>
									{series.label}
								</Typography>
							</Stack>
						))}
					</Stack>
					{metricSelector}
				</Stack>
			</Stack>

			<Stack
				direction="row"
				spacing={1}
			>
				<Stack
					justifyContent="space-between"
					sx={{ height: CHART_HEIGHT, minWidth: 44, textAlign: 'right' }}
				>
					{axisTicks.map((tickValue) => (
						<Typography
							key={tickValue}
							variant="caption"
							color="text.secondary"
							sx={{ lineHeight: 0 }}
						>
							{formatValue(tickValue)}
						</Typography>
					))}
				</Stack>

				<Box sx={{ flex: 1, minWidth: 0 }}>
					<Box
						sx={{
							position: 'relative',
							height: CHART_HEIGHT,
							borderBottom: 1,
							borderColor: 'divider',
							backgroundImage: (theme) =>
								`repeating-linear-gradient(to bottom, ${theme.palette.divider} 0, ${theme.palette.divider} 1px, transparent 1px, transparent ${CHART_HEIGHT / Y_AXIS_INTERVALS}px)`
						}}
					>
						<svg
							viewBox={`0 0 1000 ${CHART_HEIGHT}`}
							preserveAspectRatio="none"
							aria-hidden="true"
							style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
						>
							{lineSeries.map((series) => (
								<polyline
									key={series.label}
									points={series.values
										.map(
											(value, bucketIndex) =>
												`${getXPercent(bucketIndex) * 10},${CHART_HEIGHT - (getYPercent(value) / 100) * CHART_HEIGHT}`
										)
										.join(' ')}
									fill="none"
									stroke={series.color}
									strokeWidth={2.5}
									strokeLinejoin="round"
									strokeDasharray={series.isDashed ? '6 4' : undefined}
									vectorEffect="non-scaling-stroke"
								/>
							))}
						</svg>
						{buckets.map((bucket, bucketIndex) =>
							lineSeries.map((series) => (
								<Tooltip
									key={`${bucket.startDate}-${series.label}`}
									title={`${formatBucketDate(bucket.startDate)} · ${registeredLabel}: ${formatValue(registeredValues[bucketIndex])} · ${paidLabel}: ${formatValue(paidValues[bucketIndex])}`}
								>
									<Box
										sx={{
											position: 'absolute',
											left: `${getXPercent(bucketIndex)}%`,
											bottom: `${getYPercent(series.values[bucketIndex])}%`,
											width: 10,
											height: 10,
											transform: 'translate(-50%, 50%)',
											borderRadius: '50%',
											border: 2,
											borderColor: 'background.paper',
											backgroundColor: series.color
										}}
									/>
								</Tooltip>
							))
						)}
					</Box>
					<Box sx={{ position: 'relative', height: 18, mt: 0.75 }}>
						{buckets.map(
							(bucket, bucketIndex) =>
								bucketIndex % labelEvery === 0 && (
									<Typography
										key={bucket.startDate}
										variant="caption"
										color="text.secondary"
										sx={{
											position: 'absolute',
											left: `${getXPercent(bucketIndex)}%`,
											transform: 'translateX(-50%)',
											whiteSpace: 'nowrap'
										}}
									>
										{formatBucketDate(bucket.startDate)}
									</Typography>
								)
						)}
					</Box>
				</Box>
			</Stack>
		</Paper>
	);
}

export default RegisteredVsPaidLineChart;
