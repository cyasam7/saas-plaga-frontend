import { ECashClosingStatus, ETravelExpenseCategory } from 'src/app/requests/cash-closing/types';
import { formatCurrency } from 'src/app/shared/constants/formatCurrency';

export const CASH_CLOSING_STATUS_LABEL: Record<ECashClosingStatus, string> = {
	[ECashClosingStatus.SUBMITTED]: 'Por confirmar',
	[ECashClosingStatus.CONFIRMED]: 'Confirmado'
};

export const TRAVEL_EXPENSE_CATEGORY_LABEL: Record<ETravelExpenseCategory, string> = {
	[ETravelExpenseCategory.GAS]: 'Gasolina',
	[ETravelExpenseCategory.TOLL]: 'Casetas',
	[ETravelExpenseCategory.PARKING]: 'Estacionamiento',
	[ETravelExpenseCategory.FOOD]: 'Comida',
	[ETravelExpenseCategory.OTHER]: 'Otro'
};

/** Montos de los cortes: siempre con signo y separador, p. ej. "$ 1,200.00" o "−$ 50.00". */
export function formatCashAmount(amount: number): string {
	return amount < 0 ? `−$ ${formatCurrency(Math.abs(amount))}` : `$ ${formatCurrency(amount)}`;
}

/** Diferencia contra lo esperado en palabras: "Faltan $ 50.00", "Sobran $ 20.00" o "Sin diferencia". */
export function formatCashDifference(differenceAmount: number): string {
	if (differenceAmount === 0) return 'Sin diferencia';

	return `${differenceAmount < 0 ? 'Faltan' : 'Sobran'} ${formatCashAmount(Math.abs(differenceAmount))}`;
}

export function getCashDifferenceColor(differenceAmount: number): string {
	if (differenceAmount < 0) return 'error.main';

	return differenceAmount > 0 ? 'warning.dark' : 'text.secondary';
}
