import { EClientType } from 'src/app/requests/clients/types';
import { formatCurrency } from 'src/app/shared/constants/formatCurrency';

/** Montos del tablero sin centavos: "$ 184,600". */
export function formatDashboardAmount(amount: number): string {
	return `$ ${formatCurrency(amount, { decimalPlaces: 0, mode: 4 })}`;
}

export const CLIENT_TYPE_LABEL: Record<EClientType, string> = {
	[EClientType.BUSINESS]: 'Empresas',
	[EClientType.INDIVIDUAL]: 'Residenciales'
};

