import { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

export interface SummaryRowProps {
	label: string;
	value: ReactNode;
	/** Color del valor (p. ej. `error.main` para un faltante). */
	valueColor?: string;
	/** Subtotal o resultado del resumen: etiqueta en negritas y monto más grande. */
	isHighlighted?: boolean;
}

/** Fila etiqueta/monto de los resúmenes del corte; los números alinean en columna. */
function SummaryRow({ label, value, valueColor, isHighlighted = false }: SummaryRowProps) {
	return (
		<Stack
			direction="row"
			justifyContent="space-between"
			alignItems="baseline"
			spacing={2}
		>
			<Typography
				variant="body2"
				color={isHighlighted ? 'text.primary' : 'text.secondary'}
				fontWeight={isHighlighted ? 600 : undefined}
			>
				{label}
			</Typography>
			<Typography
				variant={isHighlighted ? 'subtitle1' : 'body2'}
				fontWeight={isHighlighted ? 700 : 600}
				color={valueColor}
				sx={{ fontVariantNumeric: 'tabular-nums' }}
			>
				{value}
			</Typography>
		</Stack>
	);
}

export default SummaryRow;
