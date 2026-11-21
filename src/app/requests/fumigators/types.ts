/**
 * `form` de GET /fumigator/:id/form y body de PUT /fumigator (`SaveFumigatorDTO` del API).
 * `password` solo se envía al crear: GET no la regresa.
 */
export interface IFumigatorForm {
  /** Sin id crea un fumigador nuevo junto con su usuario. */
  id?: string;
  name: string;
  email: string;
  phone: string;
  companyBranchId: string;
  password?: string;
}
