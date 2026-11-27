import { Dayjs } from 'dayjs';
import { UseFormReturn } from 'react-hook-form';
import { EClientType } from 'src/app/requests/clients/types';

export { EClientType };

export enum EBusinessMode {
	EXISTING = 'existing',
	NEW = 'new'
}

export interface IFormOrderProps {
	formHandler: UseFormReturn<IFormCreatePest>;
	disabled?: boolean;
}

export interface FormOrderProps {
	formHandler: UseFormReturn<IFormCreatePest>;
	disabled?: boolean;
	/** Solo un admin elige la sucursal; la de un coordinador la pone el API. */
	canSelectCompanyBranch?: boolean;
	/** 0: tipo y datos del cliente; 1: fecha y costo. */
	activeStep: number;
}

export interface IFormCreatePest {
	date: Dayjs | null;
	price: string;
	clientName: string;
	clientPhone: string;
	clientAddress: string;
	clientId: string;
	clientType: EClientType;
	/** Only relevant when clientType === BUSINESS: pick an existing client or create a new one. */
	businessMode: EBusinessMode;
	notes: string;
	/** Sucursal de la empresa; solo se envía cuando la elige un admin. */
	companyBranchId: string;
	/** Fumigador al que se asigna la orden al crearla (obligatorio); cadena vacía = aún sin elegir. */
	fumigatorId: string;
}
