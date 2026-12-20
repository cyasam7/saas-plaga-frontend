import { ReactNode } from 'react';
import {
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { TaskAlt } from '@mui/icons-material';
import dayjs from 'dayjs';

import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import { DATE_TIME_FORMAT } from 'src/app/shared/constants/dateFormat';
import { useQueryPendingCashByFumigator } from 'src/app/requests/cash-closing/useQueryPendingCashByFumigator';

import { formatCashAmount } from '../utils';

export interface PendingCashTabProps {
  /** Filter bar shown above the table. */
  filters: ReactNode;
  companyBranchId: string;
}

const NUMBER_CELL_SX = { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const;

// Same frame as the list grids: the table is the page's card.
const BORDERED_PANEL_SX = {
  flex: 1,
  border: 1,
  borderColor: 'divider',
  borderRadius: 2,
  backgroundColor: 'background.paper',
  overflow: 'hidden'
} as const;

/** Técnicos con órdenes cobradas que aún no entregan en un corte: a quién pedirle el corte. */
function PendingCashTab({ filters, companyBranchId }: PendingCashTabProps) {
  const { data: pendingCashByFumigator = [], isLoading } = useQueryPendingCashByFumigator({
    companyBranchId: companyBranchId || undefined
  });

  return (
    <>
      {filters}
      <Paper
        elevation={0}
        sx={BORDERED_PANEL_SX}
      >
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={28} />
          </Box>
        )}
        {!isLoading && pendingCashByFumigator.length === 0 && (
          <EmptyState
            icon={TaskAlt}
            title="Todo entregado"
            description="Ningún técnico tiene órdenes cobradas ni gastos pendientes de corte."
          />
        )}
        {!isLoading && pendingCashByFumigator.length > 0 && (
          <Box sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Técnico</TableCell>
                  <TableCell sx={NUMBER_CELL_SX}>Órdenes</TableCell>
                  <TableCell sx={NUMBER_CELL_SX}>Gastos</TableCell>
                  <TableCell sx={NUMBER_CELL_SX}>Efectivo por entregar</TableCell>
                  <TableCell>Última orden</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingCashByFumigator.map((fumigatorPendingCash) => (
                  <TableRow key={fumigatorPendingCash.fumigatorId}>
                    <TableCell>
                      <Typography
                        variant="subtitle2"
                        fontWeight="bold"
                      >
                        {fumigatorPendingCash.fumigatorName}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {fumigatorPendingCash.companyBranchName}
                      </Typography>
                    </TableCell>
                    <TableCell sx={NUMBER_CELL_SX}>{fumigatorPendingCash.pendingOrdersCount}</TableCell>
                    <TableCell sx={{ ...NUMBER_CELL_SX, color: 'text.secondary' }}>
                      {fumigatorPendingCash.pendingExpensesAmount > 0
                        ? formatCashAmount(-fumigatorPendingCash.pendingExpensesAmount)
                        : '—'}
                    </TableCell>
                    <TableCell sx={{ ...NUMBER_CELL_SX, fontWeight: 600 }}>
                      {formatCashAmount(Math.abs(fumigatorPendingCash.pendingCashAmount))}
                      {fumigatorPendingCash.pendingCashAmount < 0 && (
                        <Typography
                          variant="caption"
                          color="warning.dark"
                          display="block"
                        >
                          Le debemos
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {fumigatorPendingCash.lastFinishedAt
                        ? dayjs(fumigatorPendingCash.lastFinishedAt).format(DATE_TIME_FORMAT)
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Paper>
    </>
  );
}

export default PendingCashTab;
