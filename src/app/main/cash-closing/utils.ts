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
