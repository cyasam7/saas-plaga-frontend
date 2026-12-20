import { Grid, Typography, MenuItem, Box, Stack } from '@mui/material';
import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ReactNode, useEffect } from 'react';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import PhoneInputForm from 'app/shared/components/Form/PhoneInputForm/PhoneInputForm';
import { FormClientValues, formSchema } from '../../Forms/NewClientForm/types';

const emptyValues: FormClientValues = {
  type: 'individual',
  name: '',
  legalName: '',
  taxpayerType: undefined,
  rfc: '',
  businessActivity: '',
  requiresCompliance: false,
  locations: [],
  email: undefined,
  phone: '',
  ownerName: '',
  propertyType: undefined
};

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 600 }}
      >
        {children}
      </Typography>
      {action}
    </Box>
  );
}

export interface IndividualClientFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (clientFormValues: FormClientValues) => Promise<void>;
  defaultValues?: FormClientValues;
}

function IndividualClientForm({ open, onClose, onSubmit, defaultValues }: IndividualClientFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = useForm<FormClientValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues ?? emptyValues
  });

  useEffect(() => {
    if (open) {
      reset(defaultValues ?? emptyValues);
    }
  }, [defaultValues, open, reset]);

  async function onFormSubmit(clientFormValues: FormClientValues) {
    try {
      await onSubmit(clientFormValues);
      reset(emptyValues);
    } catch {
      // El fetcher ya mostró el error del API; se conserva el formulario para corregirlo.
    }
  }

  const handleClose = () => {
    reset(emptyValues);
    onClose();
  };

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      title={defaultValues ? 'Editar cliente residencial' : 'Nuevo cliente residencial'}
      subtitle={
        defaultValues
          ? 'Modifica los campos para actualizar la información del cliente residencial.'
          : 'Completa los campos para registrar un nuevo cliente residencial.'
      }
      onSubmit={handleSubmit(onFormSubmit)}
      submitLabel={defaultValues ? 'Guardar cambios' : 'Crear cliente residencial'}
      isSubmitting={isSubmitting}
    >
      <Stack spacing={3.5}>
        <Box>
          <SectionTitle>Información fiscal</SectionTitle>
          <Grid
            container
            spacing={2}
          >
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="name"
                label="Nombre completo"
                required
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="legalName"
                label="Razón social"
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="taxpayerType"
                label="Tipo de persona"
                fullWidth
                size="small"
                disabled={isSubmitting}
                select
              >
                <MenuItem value="">Sin especificar</MenuItem>
                <MenuItem value="fisica">Física</MenuItem>
                <MenuItem value="moral">Moral</MenuItem>
              </TextFieldForm>
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="rfc"
                label="RFC"
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
          </Grid>
        </Box>

        <Box>
          <SectionTitle>Información de contacto</SectionTitle>
          <Grid
            container
            spacing={2}
          >
            <Grid
              item
              xs={12}
              md={6}
            >
              <PhoneInputForm
                control={control}
                name="phone"
                label="Teléfono"
                required
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="email"
                label="Correo electrónico"
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="ownerName"
                label="Nombre del dueño de la propiedad"
                fullWidth
                size="small"
                disabled={isSubmitting}
              />
            </Grid>
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="propertyType"
                label="Tipo de propiedad"
                fullWidth
                size="small"
                disabled={isSubmitting}
                select
              >
                <MenuItem value="">Sin especificar</MenuItem>
                <MenuItem value="house">Casa</MenuItem>
                <MenuItem value="apartment">Departamento</MenuItem>
              </TextFieldForm>
            </Grid>
          </Grid>
        </Box>
      </Stack>
    </FormDialog>
  );
}

export default IndividualClientForm;
