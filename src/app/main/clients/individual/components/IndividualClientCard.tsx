import { MouseEvent, ReactNode } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import { ArrowForward, Badge, Email, HomeWork, LocationOn, MoreVert, Person, Phone } from '@mui/icons-material';
import { PROPERTY_TYPE_LABELS } from '../../types';
import { useNavigate } from 'react-router';
import { IClient } from 'src/app/requests/clients/types';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

function InfoRow({ icon, primary, secondary }: { icon: ReactNode; primary?: ReactNode; secondary?: string }) {
  if (!primary) return null;

  return (
    <ListItem
      disableGutters
      sx={{ py: 0.25 }}
    >
      <ListItemIcon sx={{ minWidth: 32 }}>{icon}</ListItemIcon>
      <ListItemText
        primary={primary}
        secondary={secondary}
        primaryTypographyProps={{ variant: 'body2', sx: { fontWeight: 500 } }}
        secondaryTypographyProps={{ variant: 'caption' }}
      />
    </ListItem>
  );
}

export interface IndividualClientCardProps {
  individualClient: IClient;
  onMenuOpen: (event: MouseEvent<HTMLElement>, clientId: string) => void;
}

function IndividualClientCard({ individualClient, onMenuOpen }: IndividualClientCardProps) {
  const navigate = useNavigate();
  const hasContactInfo = Boolean(individualClient.email || individualClient.phone || individualClient.address);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        transition: `box-shadow 220ms ${EASE_OUT}, transform 220ms ${EASE_OUT}`,
        '&:before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          bgcolor: 'secondary.main'
        },
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': { boxShadow: 6, transform: 'translateY(-4px)' }
        }
      }}
    >
      <CardHeader
        sx={{ pb: 0 }}
        avatar={
          <Box sx={{ color: 'secondary.main', display: 'flex' }}>
            <Person sx={{ fontSize: 36 }} />
          </Box>
        }
        action={
          <IconButton
            size="small"
            color="secondary"
            aria-label="Acciones del cliente"
            onClick={(event) => onMenuOpen(event, individualClient.id)}
          >
            <MoreVert />
          </IconButton>
        }
        title={
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, pr: 1 }}
          >
            {individualClient.name}
          </Typography>
        }
        subheader={
          individualClient.legalName ? (
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {individualClient.legalName}
            </Typography>
          ) : null
        }
      />
      <CardContent sx={{ flexGrow: 1, pt: 1, pb: 1 }}>
        <List
          dense
          disablePadding
        >
          <InfoRow
            icon={
              <Badge
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.rfc}
            secondary="RFC"
          />
          <InfoRow
            icon={
              <Person
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.ownerName}
            secondary="Dueño de la propiedad"
          />
          <InfoRow
            icon={
              <HomeWork
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.propertyType ? PROPERTY_TYPE_LABELS[individualClient.propertyType] : undefined}
            secondary="Tipo de propiedad"
          />

          {hasContactInfo && <Divider sx={{ my: 1 }} />}

          <InfoRow
            icon={
              <Email
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.email}
          />
          <InfoRow
            icon={
              <Phone
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.phoneFormatted}
          />
          <InfoRow
            icon={
              <LocationOn
                fontSize="small"
                color="secondary"
              />
            }
            primary={individualClient.address}
          />
        </List>
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          size="small"
          endIcon={<ArrowForward />}
          onClick={() => navigate(`/clients/${individualClient.id}`)}
          color="secondary"
          variant="contained"
          fullWidth
          sx={{ transition: `transform 160ms ${EASE_OUT}`, '&:active': { transform: 'scale(0.97)' } }}
        >
          Ver Detalles
        </Button>
      </CardActions>
    </Card>
  );
}

export default IndividualClientCard;
