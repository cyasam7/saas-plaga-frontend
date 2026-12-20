import PageLayout from 'app/core/page/PageLayout';
import { useQueryClient } from 'react-query';
import { useQueryClients } from 'src/app/requests/clients/useQueryClients';
import { useMutationSaveClient } from 'src/app/requests/clients/useMutationSaveClient';
import { useMutationDeleteClient } from 'src/app/requests/clients/useMutationDeleteClient';
import { clientKeys } from 'src/app/requests/clients/keys';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import { FormClientValues } from '../Forms/NewClientForm/types';
import BusinessClientList from './components/BusinessClientList';

function BusinessClients() {
  const queryClient = useQueryClient();
  const { data: businessClients = [] } = useQueryClients({ type: 'business' });
  const { mutateAsync: saveClient } = useMutationSaveClient();
  const { mutateAsync: deleteClient } = useMutationDeleteClient();

  async function handleSaveBusinessClient(clientFormValues: FormClientValues, clientId?: string) {
    await saveClient({ ...clientFormValues, ...(clientId ? { id: clientId } : {}) });
    await queryClient.invalidateQueries(clientKeys.all);
  }

  async function handleDeleteBusinessClient(clientId: string) {
    await deleteClient({ clientId });
    await queryClient.invalidateQueries(clientKeys.all);
  }

  return (
    <PageLayout
      scroll="content"
      header={
        <SimpleHeader
          title="Empresas"
          subtitle="Clientes B2B con sucursales y áreas"
        />
      }
      content={
        <div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-full">
          <BusinessClientList
            businessClients={businessClients}
            onSaveBusinessClient={handleSaveBusinessClient}
            onDeleteBusinessClient={handleDeleteBusinessClient}
          />
        </div>
      }
    />
  );
}

export default BusinessClients;
