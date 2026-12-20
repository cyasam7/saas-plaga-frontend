/** Estatus de una orden tal como los envía el API (`EStatusOrder` en `api/.../orders/domain/OrderEntity.ts`). */
export enum EStatusOrder {
  CREATED = 'CREATED',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  PASSED = 'PASSED',
  DONE = 'DONE',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED'
}

/** Cómo se cobró una orden (`EPaymentMethod` en `api/.../orders/domain/OrderEntity.ts`). */
export enum EPaymentMethod {
  CASH = 'CASH',
  TRANSFER = 'TRANSFER',
  CARD = 'CARD',
  NOT_COLLECTED = 'NOT_COLLECTED'
}

/** Motivo por el que se canceló una orden (`ECancelReason` en `api/.../orders/domain/OrderEntity.ts`). */
export enum ECancelReason {
  CLIENT_CANCELLED = 'CLIENT_CANCELLED',
  CLIENT_ABSENT = 'CLIENT_ABSENT',
  CLIENT_RESCHEDULED = 'CLIENT_RESCHEDULED',
  ADDRESS_NOT_FOUND = 'ADDRESS_NOT_FOUND',
  ACCESS_DENIED = 'ACCESS_DENIED',
  OTHER = 'OTHER'
}

/** Filtro de día de GET /order/datagrid (`EOrdersDayFilter` en `api/.../orders/domain/OrderEntity.ts`). */
export enum EOrdersDayFilter {
  ALL = 'all',
  TODAY = 'today',
  TOMORROW = 'tomorrow',
  PENDING = 'pending',
  PASSED = 'passed'
}

/** Cuerpo común de POST /order/individual y POST /order/business (`Create*OrderDTO` del API). */
export interface ICreateOrderPayload {
  /** Cliente existente; sin él, el API lo crea. */
  clientId?: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  notes?: string;
  /** ISO. */
  date: string;
  /** El DTO lo valida con `@IsNumberString`: viaja como texto (p. ej. `'700'`). */
  price: string;
  /** Sucursal de la empresa: obligatoria para un admin; a un coordinador el API le pone la suya. */
  companyBranchId?: string;
}
