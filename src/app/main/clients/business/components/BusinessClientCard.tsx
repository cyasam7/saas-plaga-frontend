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
import { ArrowForward, Badge, Business, Email, LocationOn, MoreVert, Phone, Work } from '@mui/icons-material';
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

export interface BusinessClientCardProps {
  businessClient: IClient;
  onMenuOpen: (event: MouseEvent<HTMLElement>, clientId: string) => void;
}

function BusinessClientCard({ businessClient, onMenuOpen }: BusinessClientCardProps) {
  const navigate = useNavigate();
  const hasContactInfo = Boolean(businessClient.email || businessClient.phone || businessClient.address);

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
          bgcolor: 'primary.main'
        },
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': { boxShadow: 6, transform: 'translateY(-4px)' }
        }
      }}
    >
      <CardHeader
        sx={{ pb: 0 }}
        avatar={
          <Box sx={{ color: 'primary.main', display: 'flex' }}>
            <Business sx={{ fontSize: 36 }} />
          </Box>
        }
        action={
          <IconButton
            size="small"
            color="primary"
            aria-label="Acciones de la empresa"
            onClick={(event) => onMenuOpen(event, businessClient.id)}
          >
            <MoreVert />
          </IconButton>
        }
        title={
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, pr: 1 }}
          >
            {businessClient.name}
          </Typography>
        }
        subheader={
          businessClient.legalName ? (
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {businessClient.legalName}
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
                color="primary"
              />
            }
            primary={businessClient.rfc}
            secondary="RFC"
          />
          <InfoRow
            icon={
              <Work
                fontSize="small"
                color="primary"
              />
            }
            primary={businessClient.businessActivity}
            secondary="Giro"
          />

          {hasContactInfo && <Divider sx={{ my: 1 }} />}

          <InfoRow
            icon={
              <Email
                fontSize="small"
                color="primary"
              />
            }
            primary={businessClient.email}
          />
          <InfoRow
            icon={
              <Phone
                fontSize="small"
                color="primary"
              />
            }
            primary={businessClient.phoneFormatted}
          />
          <InfoRow
            icon={
              <LocationOn
                fontSize="small"
                color="primary"
              />
            }
            primary={businessClient.address}
          />
        </List>
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          size="small"
          endIcon={<ArrowForward />}
          onClick={() => navigate(`/clients/${businessClient.id}`)}
          color="primary"
          variant="contained"
          fullWidth
          sx={{ transition: `transform 160ms ${EASE_OUT}`, '&:active': { transform: 'scale(0.97)' } }}
        >
          Ver Sucursales
        </Button>
      </CardActions>
    </Card>
  );
}

export default BusinessClientCard;
