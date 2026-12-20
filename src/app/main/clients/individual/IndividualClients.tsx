import PageLayout from 'app/core/page/PageLayout';
import { useQueryClient } from 'react-query';
import { useQueryClients } from 'src/app/requests/clients/useQueryClients';
import { useMutationSaveClient } from 'src/app/requests/clients/useMutationSaveClient';
import { useMutationDeleteClient } from 'src/app/requests/clients/useMutationDeleteClient';
import { clientKeys } from 'src/app/requests/clients/keys';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import { FormClientValues } from '../Forms/NewClientForm/types';
import IndividualClientList from './components/IndividualClientList';

function IndividualClients() {
  const queryClient = useQueryClient();
  const { data: individualClients = [] } = useQueryClients({ type: 'individual' });
  const { mutateAsync: saveClient } = useMutationSaveClient();
  const { mutateAsync: deleteClient } = useMutationDeleteClient();

  async function handleSaveIndividualClient(clientFormValues: FormClientValues, clientId?: string) {
    await saveClient({ ...clientFormValues, ...(clientId ? { id: clientId } : {}) });
    await queryClient.invalidateQueries(clientKeys.all);
  }

  async function handleDeleteIndividualClient(clientId: string) {
    await deleteClient({ clientId });
    await queryClient.invalidateQueries(clientKeys.all);
  }

  return (
    <PageLayout
      scroll="content"
      header={
        <SimpleHeader
          title="Residenciales"
          subtitle="Clientes de casa o departamento"
        />
      }
      content={
        <div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-full">
          <IndividualClientList
            individualClients={individualClients}
            onSaveIndividualClient={handleSaveIndividualClient}
            onDeleteIndividualClient={handleDeleteIndividualClient}
          />
        </div>
      }
    />
  );
}

export default IndividualClients;
