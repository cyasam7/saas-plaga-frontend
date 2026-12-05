/** Estado de un corte de caja (`ECashClosingStatus` en `api/.../cash-closing/domain/CashClosingStatus.ts`). */
export enum ECashClosingStatus {
  SUBMITTED = 'SUBMITTED',
  CONFIRMED = 'CONFIRMED'
}

/** En qué gastó el técnico (`ETravelExpenseCategory` en `api/.../travel-expense/domain/TravelExpenseCategory.ts`). */
export enum ETravelExpenseCategory {
  GAS = 'GAS',
  TOLL = 'TOLL',
  PARKING = 'PARKING',
  FOOD = 'FOOD',
  OTHER = 'OTHER'
}
