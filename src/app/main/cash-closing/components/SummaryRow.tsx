import { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

export interface SummaryRowProps {
	label: string;
	value: ReactNode;
	/** Color del valor (p. ej. `error.main` para un faltante). */
	valueColor?: string;
}

/** Fila etiqueta/monto de los resúmenes del corte; los números alinean en columna. */
function SummaryRow({ label, value, valueColor }: SummaryRowProps) {
	return (
		<Stack
			direction="row"
			justifyContent="space-between"
			spacing={2}
		>
			<Typography
				variant="body2"
				color="text.secondary"
			>
				{label}
			</Typography>
			<Typography
				variant="body2"
				fontWeight={600}
				color={valueColor}
				sx={{ fontVariantNumeric: 'tabular-nums' }}
			>
				{value}
			</Typography>
		</Stack>
	);
}

export default SummaryRow;
