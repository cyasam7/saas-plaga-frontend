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
import { Add, Business, Delete, Edit, Search } from '@mui/icons-material';
import { IClientsResponse } from 'src/app/requests/clients/useQueryClients';
import { useQueryGetClient } from 'src/app/requests/clients/useQueryGetClient';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import SearchField from 'app/shared/components/SearchField/SearchField';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import { BORDERED_PANEL_SX } from 'src/app/shared/constants/borderedPanel';
import { FormClientValues } from '../../Forms/NewClientForm/types';
import { clientToFormValues } from '../../Forms/NewClientForm/mapper';
import BusinessClientCard from './BusinessClientCard';
import BusinessClientForm from './BusinessClientForm';

const BUSINESS_CLIENT_FILTER_KEYS = ['search'] as const;

export interface BusinessClientListProps {
  businessClients: IClientsResponse;
  onSaveBusinessClient: (clientFormValues: FormClientValues, clientId?: string) => Promise<void>;
  onDeleteBusinessClient: (clientId: string) => Promise<void>;
}

function BusinessClientList({
  businessClients,
  onSaveBusinessClient,
  onDeleteBusinessClient
}: BusinessClientListProps) {
  const { filters, setFilters } = useFilterParams(BUSINESS_CLIENT_FILTER_KEYS);
  const searchTerm = filters.search;
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showSaveClientForm, setShowSaveClientForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  // Al editar se carga la empresa completa (con ubicaciones) antes de abrir el formulario.
  const [editingClientId, setEditingClientId] = useState('');
  const { data: editingClient } = useQueryGetClient({ clientId: editingClientId }, Boolean(editingClientId));
  const editingClientFormValues = useMemo(
    () => (editingClient ? clientToFormValues(editingClient) : undefined),
    [editingClient]
  );
  const isLoadingEditingClient = Boolean(editingClientId) && !editingClient;

  const normalizedSearchTerm = searchTerm.toLowerCase();
  const filteredBusinessClients = businessClients.filter(
    (businessClient) =>
      businessClient.name.toLowerCase().includes(normalizedSearchTerm) ||
      (businessClient.email?.toLowerCase().includes(normalizedSearchTerm) ?? false) ||
      (businessClient.phone?.includes(searchTerm) ?? false)
  );
  const showEmptyState = businessClients.length === 0;
  const showNoResults = !showEmptyState && filteredBusinessClients.length === 0;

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
    if (selectedClientId) onDeleteBusinessClient(selectedClientId);
    setShowDeleteDialog(false);
    setSelectedClientId(null);
  };

  const handleFormClose = () => {
    setShowSaveClientForm(false);
    setSelectedClientId(null);
    setEditingClientId('');
  };

  const handleFormSubmit = async (clientFormValues: FormClientValues) => {
    await onSaveBusinessClient(clientFormValues, selectedClientId ?? undefined);
    handleFormClose();
  };

  const newBusinessClientButton = (
    <Button
      variant="contained"
      color="primary"
      startIcon={<Add />}
      onClick={() => setShowSaveClientForm(true)}
      sx={{ fontWeight: 600 }}
    >
      Nueva empresa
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
            ariaLabel="Buscar empresas"
            value={searchTerm}
            onChange={(nextSearchTerm) => setFilters({ search: nextSearchTerm })}
            sx={{ width: { xs: '100%', sm: 300 } }}
          />
          {newBusinessClientButton}
        </Box>
      )}

      {showEmptyState || showNoResults ? (
        <Paper
          elevation={0}
          sx={{ ...BORDERED_PANEL_SX, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {showEmptyState ? (
            <EmptyState
              icon={Business}
              title="No hay empresas"
              description="Comienza agregando tu primera empresa."
              action={newBusinessClientButton}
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
            {filteredBusinessClients.map((businessClient) => (
              <Grid
                item
                xs={12}
                md={6}
                lg={4}
                key={businessClient.id}
              >
                <BusinessClientCard
                  businessClient={businessClient}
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
            Mostrando {filteredBusinessClients.length} de {businessClients.length} empresas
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

      <BusinessClientForm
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
          <Typography>¿Estás seguro de que deseas eliminar esta empresa? Esta acción no se puede deshacer.</Typography>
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

export default BusinessClientList;
