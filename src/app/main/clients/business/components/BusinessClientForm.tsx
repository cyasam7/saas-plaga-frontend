import { Button, Grid, Typography, MenuItem, Paper, Box, IconButton, Stack } from '@mui/material';
import FormDialog from 'app/shared/components/FormDialog/FormDialog';
import { Add, DeleteOutline, AddCircleOutline, PlaceOutlined } from '@mui/icons-material';
import { useForm, useFieldArray, useFormState, Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ReactNode, useEffect } from 'react';
import TextFieldForm from 'app/shared/components/Form/TextFieldForm/TextFieldForm';
import PhoneInputForm from 'app/shared/components/Form/PhoneInputForm/PhoneInputForm';
import CheckboxForm from 'app/shared/components/Form/CheckboxForm/CheckboxForm';
import { FormClientValues, formSchema } from '../../Forms/NewClientForm/types';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

// Subtle entrance for dynamically added rows/cards. Movement is removed under
// reduced-motion; opacity stays to keep the appearance comprehensible.
const enterAnimation = {
  animation: `clientFadeInUp 240ms ${EASE_OUT}`,
  '@keyframes clientFadeInUp': {
    from: { opacity: 0, transform: 'translateY(8px)' },
    to: { opacity: 1, transform: 'translateY(0)' }
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'clientFade 200ms ease',
    '@keyframes clientFade': { from: { opacity: 0 }, to: { opacity: 1 } }
  }
};

const pressFeedback = {
  transition: `transform 160ms ${EASE_OUT}`,
  '&:active': { transform: 'scale(0.97)' }
};

const emptyValues: FormClientValues = {
  type: 'business',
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

/** Áreas con las que nace cada ubicación nueva; el usuario puede editarlas o agregar más. */
const DEFAULT_LOCATION_AREAS = [
  { name: 'Exterior', description: '' },
  { name: 'Interior', description: '' }
];

function AreasFieldArray({ control, locationIndex }: { control: Control<FormClientValues>; locationIndex: number }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `locations.${locationIndex}.areas`
  });
  const { errors } = useFormState({ control, name: `locations.${locationIndex}.areas` });
  const areasErrorMessage =
    errors.locations?.[locationIndex]?.areas?.root?.message ?? errors.locations?.[locationIndex]?.areas?.message;

  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4 }}
      >
        Áreas
      </Typography>
      {fields.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5, mb: 1 }}
        >
          Sin áreas registradas.
        </Typography>
      )}
      {areasErrorMessage && (
        <Typography
          variant="body2"
          color="error"
          sx={{ mt: 0.5 }}
        >
          {areasErrorMessage}
        </Typography>
      )}
      <Stack
        spacing={1}
        sx={{ mt: 1 }}
      >
        {fields.map((field, areaIndex) => (
          <Box
            key={field.id}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, ...enterAnimation }}
          >
            <TextFieldForm<FormClientValues>
              control={control}
              name={`locations.${locationIndex}.areas.${areaIndex}.name`}
              label="Nombre del área"
              fullWidth
              size="small"
            />
            <IconButton
              color="error"
              size="small"
              sx={pressFeedback}
              onClick={() => remove(areaIndex)}
            >
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Stack>
      <Button
        startIcon={<AddCircleOutline />}
        size="small"
        sx={{ mt: 1, ...pressFeedback }}
        onClick={() => append({ name: '', description: '' })}
      >
        Agregar área
      </Button>
    </Box>
  );
}

function LocationsFieldArray({ control, disabled }: { control: Control<FormClientValues>; disabled?: boolean }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'locations'
  });

  const { errors } = useFormState({ control, name: 'locations' });
  const locationsErrorMessage = errors.locations?.root?.message ?? errors.locations?.message;

  const addLocation = () =>
    append({
      name: '',
      address: '',
      contactPhone: '',
      contactPerson: '',
      references: '',
      areas: DEFAULT_LOCATION_AREAS
    });

  return (
    <Box>
      <SectionTitle
        action={
          fields.length > 0 ? (
            <Button
              startIcon={<Add />}
              variant="outlined"
              size="small"
              sx={pressFeedback}
              onClick={addLocation}
            >
              Agregar ubicación
            </Button>
          ) : undefined
        }
      >
        Ubicaciones
      </SectionTitle>

      {fields.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            textAlign: 'center',
            borderStyle: 'dashed',
            bgcolor: 'background.default'
          }}
        >
          <PlaceOutlined sx={{ fontSize: 36, color: 'text.disabled', mb: 1 }} />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Aún no has agregado ubicaciones. Cada empresa necesita al menos una.
          </Typography>
          {locationsErrorMessage && (
            <Typography
              variant="body2"
              color="error"
              sx={{ mb: 2 }}
            >
              {locationsErrorMessage}
            </Typography>
          )}
          <Button
            startIcon={<Add />}
            variant="contained"
            size="small"
            sx={pressFeedback}
            onClick={addLocation}
          >
            Agregar ubicación
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {fields.map((field, index) => (
            <Paper
              key={field.id}
              variant="outlined"
              sx={{ p: 2.5, ...enterAnimation }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600 }}
                >
                  Ubicación {index + 1}
                </Typography>
                <IconButton
                  color="error"
                  size="small"
                  sx={pressFeedback}
                  onClick={() => remove(index)}
                >
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Box>
              <Grid
                container
                spacing={2}
              >
                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <TextFieldForm<FormClientValues>
                    control={control}
                    name={`locations.${index}.name`}
                    label="Nombre (Ej: Sucursal centro)"
                    required
                    fullWidth
                    size="small"
                    disabled={disabled}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <TextFieldForm<FormClientValues>
                    control={control}
                    name={`locations.${index}.address`}
                    label="Dirección completa"
                    required
                    fullWidth
                    size="small"
                    disabled={disabled}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <PhoneInputForm
                    control={control}
                    name={`locations.${index}.contactPhone`}
                    label="Teléfono del responsable"
                    required
                    fullWidth
                    size="small"
                    disabled={disabled}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <TextFieldForm<FormClientValues>
                    control={control}
                    name={`locations.${index}.contactPerson`}
                    label="Responsable en sitio"
                    fullWidth
                    size="small"
                    disabled={disabled}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                >
                  <TextFieldForm<FormClientValues>
                    control={control}
                    name={`locations.${index}.references`}
                    label="Referencias"
                    fullWidth
                    size="small"
                    multiline
                    disabled={disabled}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                >
                  <AreasFieldArray
                    control={control}
                    locationIndex={index}
                  />
                </Grid>
              </Grid>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export interface BusinessClientFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (clientFormValues: FormClientValues) => Promise<void>;
  defaultValues?: FormClientValues;
}

function BusinessClientForm({ open, onClose, onSubmit, defaultValues }: BusinessClientFormProps) {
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
      title={defaultValues ? 'Editar empresa' : 'Nueva empresa'}
      subtitle={
        defaultValues
          ? 'Modifica los campos para actualizar la información de la empresa.'
          : 'Completa los campos para registrar una nueva empresa.'
      }
      onSubmit={handleSubmit(onFormSubmit)}
      submitLabel={defaultValues ? 'Guardar cambios' : 'Crear empresa'}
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
                label="Nombre de la empresa"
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
          <SectionTitle>Detalles de la empresa</SectionTitle>
          <Grid
            container
            spacing={2}
            alignItems="center"
          >
            <Grid
              item
              xs={12}
              md={6}
            >
              <TextFieldForm
                control={control}
                name="businessActivity"
                label="Giro"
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
              <CheckboxForm
                control={control}
                name="requiresCompliance"
                label="Requiere cumplimiento normativo"
                disabled={isSubmitting}
              />
            </Grid>
          </Grid>
        </Box>

        <LocationsFieldArray
          control={control}
          disabled={isSubmitting}
        />
      </Stack>
    </FormDialog>
  );
}

export default BusinessClientForm;
