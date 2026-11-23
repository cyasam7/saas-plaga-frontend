/**
 * `form` de GET /administrator/:id/form y body de PUT /administrator (`SaveAdministratorDTO` del API).
 * `password` solo se envía al crear: GET no la regresa.
 */
export interface IAdministratorForm {
  /** Id del usuario. Sin id crea un administrador nuevo. */
  id?: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
}
