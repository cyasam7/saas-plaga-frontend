import { Box, Divider, Paper, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { DATE_TIME_FORMAT } from 'src/app/shared/constants/dateFormat';

import { IGetCashClosingDetailResponse } from 'src/app/requests/cash-closing/useQueryGetCashClosingDetail';

import SummaryRow from './SummaryRow';
import { formatCashAmount, formatCashDifference, getCashDifferenceColor } from '../utils';

export interface CashClosingSummaryProps {
  cashClosing: IGetCashClosingDetailResponse;
}

/** Resumen del corte como recibo: cobrado − gastos = a entregar, su diferencia, la nota del técnico y quién lo confirmó. */
function CashClosingSummary({ cashClosing }: CashClosingSummaryProps) {
  const { expectedCashAmount, declaredDifferenceAmount, confirmation, totals } = cashClosing;

  return (
    <Paper variant="outlined">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        divider={
          <Divider
            orientation="vertical"
            flexItem
          />
        }
      >
        <Box sx={{ p: 2, flex: 2 }}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            Efectivo
          </Typography>
          <Stack spacing={0.75}>
            <SummaryRow
              label="Cobrado en órdenes"
              value={formatCashAmount(cashClosing.collectedCashAmount)}
            />
            {cashClosing.expensesAmount > 0 && (
              <SummaryRow
                label={`Gastos de viaje (${cashClosing.travelExpenses.length})`}
                value={formatCashAmount(-cashClosing.expensesAmount)}
              />
            )}
            <Divider />
            <SummaryRow
              label={expectedCashAmount < 0 ? 'La oficina le debe' : 'Efectivo a entregar'}
              value={formatCashAmount(Math.abs(expectedCashAmount))}
              isHighlighted
            />
            <SummaryRow
              label="Declarado por el técnico"
              value={formatCashAmount(cashClosing.declaredCashAmount)}
            />
            {confirmation && (
              <SummaryRow
                label="Recibido por la oficina"
                value={formatCashAmount(confirmation.receivedCashAmount)}
              />
            )}
            <Divider />
            {confirmation ? (
              <>
                <SummaryRow
                  label="Resultado al recibir"
                  value={formatCashDifference(confirmation.receivedDifferenceAmount)}
                  valueColor={getCashDifferenceColor(confirmation.receivedDifferenceAmount)}
                  isHighlighted
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  textAlign="right"
                >
                  Según lo declarado: {formatCashDifference(declaredDifferenceAmount)}
                </Typography>
              </>
            ) : (
              <SummaryRow
                label="Según lo declarado"
                value={formatCashDifference(declaredDifferenceAmount)}
                valueColor={getCashDifferenceColor(declaredDifferenceAmount)}
                isHighlighted
              />
            )}
          </Stack>
        </Box>

        <Box sx={{ p: 2, flex: 1 }}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            Otros métodos
          </Typography>
          <Stack spacing={0.75}>
            <SummaryRow
              label="Transferencia"
              value={formatCashAmount(totals.transfer)}
            />
            <SummaryRow
              label="Tarjeta"
              value={formatCashAmount(totals.card)}
            />
            <SummaryRow
              label="No se cobró"
              value={`${totals.notCollectedCount} ${totals.notCollectedCount === 1 ? 'orden' : 'órdenes'}`}
            />
          </Stack>
        </Box>
      </Stack>

      <Divider />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        divider={
          <Divider
            orientation="vertical"
            flexItem
          />
        }
      >
        <Box sx={{ p: 2, flex: 2 }}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            Nota del técnico
          </Typography>
          <Typography
            variant="body2"
            color={cashClosing.notes ? 'text.primary' : 'text.secondary'}
            sx={{ whiteSpace: 'pre-line' }}
          >
            {cashClosing.notes || 'Sin nota'}
          </Typography>
        </Box>

        <Box sx={{ p: 2, flex: 1 }}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            Confirmado por
          </Typography>
          {confirmation ? (
            <>
              <Typography
                variant="body2"
                fontWeight={600}
              >
                {confirmation.confirmedByName ?? 'Sin nombre'}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
              >
                {dayjs(confirmation.confirmedAt).format(DATE_TIME_FORMAT)}
              </Typography>
              {confirmation.officeNotes && (
                <Typography
                  variant="body2"
                  sx={{ mt: 1, whiteSpace: 'pre-line' }}
                >
                  {confirmation.officeNotes}
                </Typography>
              )}
            </>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Pendiente de confirmar
            </Typography>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}

export default CashClosingSummary;
