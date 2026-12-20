import { Container } from '@mui/material';
import { Navigate } from 'react-router-dom';
import { IRouteConfig } from 'app/core/routing/types';
import BusinessClients from './business/BusinessClients';
import IndividualClients from './individual/IndividualClients';
import { ClientDetail } from './ClientDetail';

const ClientsAppConfig: IRouteConfig = {
  routes: [
    {
      path: '/clients',
      element: (
        <Navigate
          to="/clients/business"
          replace
        />
      )
    },
    {
      path: '/clients/business',
      element: <BusinessClients />
    },
    {
      path: '/clients/individual',
      element: <IndividualClients />
    },
    {
      path: '/clients/:clientId',
      element: (
        <Container maxWidth="xl">
          <ClientDetail />
        </Container>
      )
    }
  ]
};

export default ClientsAppConfig;
