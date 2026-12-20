import { MouseEvent, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Menu,
  MenuItem,
  Paper,
  Typography
} from '@mui/material';
import { Add, Delete, Edit, Person, Search } from '@mui/icons-material';
import { IClientsResponse } from 'src/app/requests/clients/useQueryClients';
import { useQueryGetClient } from 'src/app/requests/clients/useQueryGetClient';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import SearchField from 'app/shared/components/SearchField/SearchField';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import { BORDERED_PANEL_SX } from 'src/app/shared/constants/borderedPanel';
import { FormClientValues } from '../../Forms/NewClientForm/types';
import { clientToFormValues } from '../../Forms/NewClientForm/mapper';
import IndividualClientCard from './IndividualClientCard';
import IndividualClientForm from './IndividualClientForm';

const INDIVIDUAL_CLIENT_FILTER_KEYS = ['search'] as const;

export interface IndividualClientListProps {
  individualClients: IClientsResponse;
  onSaveIndividualClient: (clientFormValues: FormClientValues, clientId?: string) => Promise<void>;
  onDeleteIndividualClient: (clientId: string) => Promise<void>;
}

function IndividualClientList({
  individualClients,
  onSaveIndividualClient,
  onDeleteIndividualClient
}: IndividualClientListProps) {
  const { filters, setFilters } = useFilterParams(INDIVIDUAL_CLIENT_FILTER_KEYS);
  const searchTerm = filters.search;
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showSaveClientForm, setShowSaveClientForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  // Al editar se carga el cliente completo antes de abrir el formulario.
  const [editingClientId, setEditingClientId] = useState('');
  const { data: editingClient } = useQueryGetClient({ clientId: editingClientId }, Boolean(editingClientId));
  const editingClientFormValues = useMemo(
    () => (editingClient ? clientToFormValues(editingClient) : undefined),
    [editingClient]
  );
  const isLoadingEditingClient = Boolean(editingClientId) && !editingClient;

  const normalizedSearchTerm = searchTerm.toLowerCase();
  const filteredIndividualClients = individualClients.filter(
    (individualClient) =>
      individualClient.name.toLowerCase().includes(normalizedSearchTerm) ||
      (individualClient.email?.toLowerCase().includes(normalizedSearchTerm) ?? false) ||
      (individualClient.phone?.includes(searchTerm) ?? false)
  );
  const showEmptyState = individualClients.length === 0;
  const showNoResults = !showEmptyState && filteredIndividualClients.length === 0;

  const handleMenuOpen = (event: MouseEvent<HTMLElement>, clientId: string) => {
    setMenuAnchorEl(event.currentTarget);
    setSelectedClientId(clientId);
  };

  const handleEdit = () => {
    setMenuAnchorEl(null);
    if (selectedClientId) setEditingClientId(selectedClientId);
    setShowSaveClientForm(true);
  };

  const handleDelete = () => {
    setMenuAnchorEl(null);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (selectedClientId) onDeleteIndividualClient(selectedClientId);
    setShowDeleteDialog(false);
    setSelectedClientId(null);
  };

  const handleFormClose = () => {
    setShowSaveClientForm(false);
    setSelectedClientId(null);
    setEditingClientId('');
  };

  const handleFormSubmit = async (clientFormValues: FormClientValues) => {
    await onSaveIndividualClient(clientFormValues, selectedClientId ?? undefined);
    handleFormClose();
  };

  const newIndividualClientButton = (
    <Button
      variant="contained"
      color="primary"
      startIcon={<Add />}
      onClick={() => setShowSaveClientForm(true)}
      sx={{ fontWeight: 600 }}
    >
      Nuevo cliente residencial
    </Button>
  );

  return (
    <>
      {!showEmptyState && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 1.5,
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            mb: 2
          }}
        >
          <SearchField
            placeholder="Buscar por nombre, correo o teléfono"
            ariaLabel="Buscar clientes residenciales"
            value={searchTerm}
            onChange={(nextSearchTerm) => setFilters({ search: nextSearchTerm })}
            sx={{ width: { xs: '100%', sm: 300 } }}
          />
          {newIndividualClientButton}
        </Box>
      )}

      {showEmptyState || showNoResults ? (
        <Paper
          elevation={0}
          sx={{ ...BORDERED_PANEL_SX, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {showEmptyState ? (
            <EmptyState
              icon={Person}
              title="No hay clientes residenciales"
              description="Comienza agregando tu primer cliente residencial."
              action={newIndividualClientButton}
            />
          ) : (
            <EmptyState
              icon={Search}
              title="No se encontraron resultados"
              description="Intenta con otros términos de búsqueda."
            />
          )}
        </Paper>
      ) : (
        <>
          <Grid
            container
            spacing={3}
          >
            {filteredIndividualClients.map((individualClient) => (
              <Grid
                item
                xs={12}
                md={6}
                lg={4}
                key={individualClient.id}
              >
                <IndividualClientCard
                  individualClient={individualClient}
                  onMenuOpen={handleMenuOpen}
                />
              </Grid>
            ))}
          </Grid>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 2 }}
          >
            Mostrando {filteredIndividualClients.length} de {individualClients.length} clientes residenciales
          </Typography>
        </>
      )}

      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={() => setMenuAnchorEl(null)}
      >
        <MenuItem onClick={handleEdit}>
          <Edit
            fontSize="small"
            sx={{ mr: 1 }}
          />
          Editar
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={handleDelete}
          sx={{ color: 'error.main' }}
        >
          <Delete
            fontSize="small"
            sx={{ mr: 1 }}
          />
          Eliminar
        </MenuItem>
      </Menu>

      <IndividualClientForm
        open={showSaveClientForm && !isLoadingEditingClient}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        defaultValues={editingClientFormValues}
      />

      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
      >
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default IndividualClientList;
