/**
 * `form` de GET /coordinator/:id/form y body de PUT /coordinator (`SaveCoordinatorDTO` del API).
 * `password` solo se envía al crear: GET no la regresa.
 */
export interface ICoordinatorForm {
  /** Sin id crea un coordinador nuevo junto con su usuario. */
  id?: string;
  name: string;
  email: string;
  phone: string;
  companyBranchId: string;
  password?: string;
}
