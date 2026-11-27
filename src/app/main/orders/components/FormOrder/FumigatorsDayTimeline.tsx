import { useEffect, useRef } from 'react';
import { Box, Checkbox, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';
import { StorefrontOutlined } from '@mui/icons-material';
import { alpha, Theme } from '@mui/material/styles';
import dayjs, { Dayjs } from 'dayjs';
import {
	IFumigatorsDayScheduleResponse,
	useQueryFumigatorsDaySchedule
} from 'src/app/requests/orders/useQueryFumigatorsDaySchedule';
import { useQueryFumigatorsToAssignOrder } from 'src/app/requests/orders/useQueryFumigatorsToAssignOrder';
import { statusLabel, statusTone, statusToneColors } from '../../utils';

interface FumigatorsDayTimelineProps {
	/** Fecha y hora elegidas para la nueva orden; sin ella no se consulta nada. */
	selectedDate: Dayjs | null;
	/** Fumigador elegido para la orden; cadena vacía = ninguno. */
	selectedFumigatorId: string;
	onSelectedFumigatorIdChange: (fumigatorId: string) => void;
	/** Sucursal elegida por un admin en el paso 1; solo se muestran sus fumigadores. Vacía = todos los que mande el API. */
	companyBranchId: string;
	disabled?: boolean;
}

interface FumigatorTimelineRowProps {
	fumigatorName: string;
	/** Sin ella (fila "Sin asignar") no se muestra. */
	companyBranchName?: string;
	fumigatorOrders: IFumigatorsDayScheduleResponse['orders'];
	timelineStartHour: number;
	timelineEndHour: number;
	selectedDate: Dayjs;
	/** Sin checkbox (fila "Sin asignar"). */
	isSelectable: boolean;
	isSelected: boolean;
	/** Motivo por el que no se puede elegir (p. ej. sin firma); sin él, se puede. */
	selectionDisabledReason?: string;
	onToggleSelected: () => void;
	disabled?: boolean;
}

const DEFAULT_TIMELINE_START_HOUR = 7;
const DEFAULT_TIMELINE_END_HOUR = 21;
/** Las órdenes no tienen duración: cada una se dibuja como un bloque de una hora. */
const ORDER_BLOCK_HOURS = 1;
/** Ancho fijo por hora: la línea de tiempo se desplaza en horizontal en vez de comprimir las órdenes. */
const HOUR_WIDTH_PX = 180;
const ROW_HEIGHT_PX = 88;
const NAME_COLUMN_WIDTH = 250;
const CHECKBOX_COLUMN_WIDTH = 40;
const HOUR_HEADER_HEIGHT_PX = 28;
/** Unas cuatro filas a la vista; con más fumigadores se desplaza en vertical y el costo sigue visible debajo. */
const TIMELINE_MAX_HEIGHT_PX = HOUR_HEADER_HEIGHT_PX + ROW_HEIGHT_PX * 4;

/** Ocupado si alguna de sus órdenes empieza a menos de una hora (lo que dura un bloque) de la hora elegida. */
function hasOrderNearSelectedTime(fumigatorOrders: IFumigatorsDayScheduleResponse['orders'], selectedDate: Dayjs): boolean {
	return fumigatorOrders.some(
		(order) => Math.abs(dayjs(order.date).diff(selectedDate, 'minute')) < ORDER_BLOCK_HOURS * 60
	);
}

/**
 * Distancia en px desde el inicio de la línea de tiempo (la hora `timelineStartHour` del día elegido) hasta una
 * fecha. Es negativa para una orden del día anterior, que se dibuja cortada al inicio.
 */
function getTimelineOffsetPx(date: Dayjs, selectedDate: Dayjs, timelineStartHour: number): number {
	const timelineStart = selectedDate.startOf('day').add(timelineStartHour, 'hour');
	return (date.diff(timelineStart, 'minute') / 60) * HOUR_WIDTH_PX;
}

/** Columna del nombre fija al desplazarse; opaca para que las órdenes pasen por debajo. */
function getStickyNameColumnSx(isSelected: boolean) {
	return {
		position: 'sticky',
		left: 0,
		zIndex: 2,
		width: NAME_COLUMN_WIDTH,
		flexShrink: 0,
		alignSelf: 'stretch',
		display: 'flex',
		alignItems: 'center',
		borderRight: 1,
		borderColor: 'divider',
		bgcolor: 'background.paper',
		backgroundImage: (theme: Theme) =>
			isSelected
				? `linear-gradient(${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.primary.main, 0.08)})`
				: 'none'
	} as const;
}

function FumigatorTimelineRow(props: FumigatorTimelineRowProps) {
	const {
		fumigatorName,
		companyBranchName,
		fumigatorOrders,
		timelineStartHour,
		timelineEndHour,
		selectedDate,
		isSelectable,
		isSelected,
		selectionDisabledReason,
		onToggleSelected,
		disabled
	} = props;

	const hasNearbyOrder = hasOrderNearSelectedTime(fumigatorOrders, selectedDate);
	// No se puede asignar a quien no tiene firma ni a quien ya tiene una orden a esa hora.
	const isSelectionBlocked = Boolean(selectionDisabledReason) || hasNearbyOrder;

	const availabilityLabel = selectionDisabledReason
		? selectionDisabledReason
		: hasNearbyOrder
			? 'Ocupado cerca de esa hora'
			: fumigatorOrders.length === 0
				? 'Libre todo el día'
				: `${fumigatorOrders.length} ${fumigatorOrders.length === 1 ? 'orden' : 'órdenes'} este día`;
	const availabilityColor = selectionDisabledReason
		? 'text.disabled'
		: hasNearbyOrder
			? 'warning.main'
			: fumigatorOrders.length === 0
				? 'success.main'
				: 'info.main';

	return (
		<Stack
			direction="row"
			sx={{
				height: ROW_HEIGHT_PX,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: (theme) => (isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent')
			}}
		>
			<Box sx={getStickyNameColumnSx(isSelected)}>
				<Box sx={{ width: CHECKBOX_COLUMN_WIDTH, flexShrink: 0 }}>
					{isSelectable ? (
						<Tooltip
							title={
								selectionDisabledReason ??
								(hasNearbyOrder ? 'Ya tiene una orden a esa hora; elige otra hora o a otro fumigador.' : '')
							}
						>
							{/* El span deja mostrar el tooltip aunque el checkbox esté deshabilitado. */}
							<span>
								<Checkbox
									size="small"
									checked={isSelected}
									disabled={disabled || isSelectionBlocked}
									onChange={onToggleSelected}
									inputProps={{ 'aria-label': `Asignar a ${fumigatorName}` }}
								/>
							</span>
						</Tooltip>
					) : null}
				</Box>
				<Box sx={{ minWidth: 0, pr: 1.5, py: 0.75 }}>
					{/* El nombre se parte en hasta dos líneas en vez de cortarse; si aun así no cabe, va completo en el title. */}
					<Typography
						variant="body2"
						fontWeight={600}
						title={fumigatorName}
						sx={{
							lineHeight: 1.25,
							display: '-webkit-box',
							WebkitLineClamp: 2,
							WebkitBoxOrient: 'vertical',
							overflow: 'hidden',
							wordBreak: 'break-word'
						}}
					>
						{fumigatorName}
					</Typography>
					{companyBranchName ? (
						<Stack
							direction="row"
							alignItems="center"
							spacing={0.25}
							sx={{ color: 'text.secondary', minWidth: 0 }}
						>
							<StorefrontOutlined sx={{ fontSize: 13, flexShrink: 0 }} />
							<Typography
								variant="caption"
								noWrap
								title={companyBranchName}
							>
								{companyBranchName}
							</Typography>
						</Stack>
					) : null}
					<Stack
						direction="row"
						alignItems="center"
						spacing={0.5}
						sx={{ mt: 0.25 }}
					>
						<Box
							aria-hidden
							sx={{
								width: 8,
								height: 8,
								flexShrink: 0,
								borderRadius: '50%',
								bgcolor: availabilityColor
							}}
						/>
						<Typography
							variant="caption"
							color={availabilityColor === 'success.main' ? 'text.secondary' : availabilityColor}
							noWrap
						>
							{availabilityLabel}
						</Typography>
					</Stack>
				</Box>
			</Box>
			<Box
				sx={{
					position: 'relative',
					flexShrink: 0,
					width: (timelineEndHour - timelineStartHour) * HOUR_WIDTH_PX,
					my: 0.5,
					// Recorta la parte de una orden del día anterior que cae antes de la medianoche.
					overflow: 'hidden',
					borderRadius: 1,
					bgcolor: 'action.hover',
					// Una guía vertical por hora.
					backgroundImage: (theme) =>
						`repeating-linear-gradient(to right, ${theme.palette.divider} 0 1px, transparent 1px ${HOUR_WIDTH_PX}px)`
				}}
			>
				{fumigatorOrders.map((order) => {
					const orderDate = dayjs(order.date);
					// Una orden del día anterior lleva su fecha para no confundirla con una de este día.
					const orderTimeLabel = orderDate.isSame(selectedDate, 'day')
						? orderDate.format('HH:mm')
						: orderDate.format('DD/MM HH:mm');
					const toneColors = statusToneColors[statusTone[order.status] ?? 'neutral'];

					return (
						<Tooltip
							key={order.id}
							title={
								<>
									{orderTimeLabel} · {order.folio} · {statusLabel[order.status]}
									<br />
									{order.clientName}
									<br />
									{order.clientAddress}
								</>
							}
						>
							<Box
								sx={{
									position: 'absolute',
									top: 3,
									bottom: 3,
									left: getTimelineOffsetPx(orderDate, selectedDate, timelineStartHour) + 2,
									width: ORDER_BLOCK_HOURS * HOUR_WIDTH_PX - 4,
									px: 1,
									display: 'flex',
									flexDirection: 'column',
									justifyContent: 'center',
									overflow: 'hidden',
									borderRadius: 0.75,
									borderLeft: 3,
									borderColor: toneColors.dot,
									bgcolor: toneColors.background,
									color: toneColors.text
								}}
							>
								<Stack
									direction="row"
									spacing={0.75}
									sx={{ minWidth: 0 }}
								>
									<Typography
										variant="caption"
										fontWeight={700}
									>
										{orderTimeLabel}
									</Typography>
									<Typography
										variant="caption"
										noWrap
									>
										{order.folio} · {statusLabel[order.status]}
									</Typography>
								</Stack>
								<Typography
									variant="caption"
									fontWeight={600}
									noWrap
								>
									{order.clientName}
								</Typography>
								<Typography
									variant="caption"
									noWrap
									sx={{ opacity: 0.8 }}
								>
									{order.clientAddress}
								</Typography>
							</Box>
						</Tooltip>
					);
				})}
			</Box>
		</Stack>
	);
}

/** Línea de tiempo del día elegido: una fila por fumigador con sus órdenes, para ver quién está libre. */
function FumigatorsDayTimeline(props: FumigatorsDayTimelineProps) {
	const { selectedDate, selectedFumigatorId, onSelectedFumigatorIdChange, companyBranchId, disabled } = props;

	const timelineScrollRef = useRef<HTMLDivElement>(null);
	const selectedTimeLineRef = useRef<HTMLDivElement>(null);

	const hasSelectedDate = Boolean(selectedDate?.isValid());
	const { data: allFumigators = [], isLoading: isLoadingFumigators } = useQueryFumigatorsToAssignOrder(
		undefined,
		hasSelectedDate
	);
	// Un admin recibe los de todas las sucursales: se dejan solo los de la sucursal elegida. Un coordinador no la
	// elige (queda vacía) y el API ya le manda solo los de la suya.
	const fumigators = companyBranchId
		? allFumigators.filter((fumigator) => fumigator.companyBranchId === companyBranchId)
		: allFumigators;
	// Trae también el día anterior: una orden de las 23:30 sigue ocupando al fumigador pasada la medianoche.
	const { data: daySchedule, isLoading: isLoadingOrders } = useQueryFumigatorsDaySchedule(
		{ date: (selectedDate ?? dayjs()).format('YYYY-MM-DD') },
		hasSelectedDate
	);

	const isLoading = isLoadingFumigators || isLoadingOrders;

	// Órdenes que ocupan parte del día elegido: las de ese día y las del anterior cuyo bloque pasa de la medianoche.
	const selectedDayOrders =
		selectedDate && selectedDate.isValid()
			? (daySchedule?.orders ?? []).filter((order) => {
					const orderDate = dayjs(order.date);
					return (
						orderDate.add(ORDER_BLOCK_HOURS, 'hour').isAfter(selectedDate.startOf('day')) &&
						!orderDate.isAfter(selectedDate.endOf('day'))
					);
				})
			: [];

	// Si al cambiar la fecha u hora el fumigador elegido queda ocupado, se quita la selección
	// (su checkbox queda deshabilitado y no se podría desmarcar).
	const isSelectedFumigatorBusy =
		Boolean(selectedFumigatorId) &&
		Boolean(selectedDate) &&
		selectedDate.isValid() &&
		hasOrderNearSelectedTime(
			selectedDayOrders.filter((order) => order.assignedId === selectedFumigatorId),
			selectedDate
		);
	// Igual si al cambiar de sucursal el fumigador elegido ya no está en la lista.
	const isSelectedFumigatorOutOfList =
		Boolean(selectedFumigatorId) &&
		!isLoadingFumigators &&
		hasSelectedDate &&
		!fumigators.some((fumigator) => fumigator.userId === selectedFumigatorId);
	const isSelectedFumigatorUnavailable = isSelectedFumigatorBusy || isSelectedFumigatorOutOfList;
	useEffect(() => {
		if (isSelectedFumigatorUnavailable) onSelectedFumigatorIdChange('');
	}, [isSelectedFumigatorUnavailable, onSelectedFumigatorIdChange]);

	// Al cambiar la fecha u hora, centra la línea de la hora elegida en el área visible.
	const selectedTimestamp = hasSelectedDate ? selectedDate.valueOf() : null;
	useEffect(() => {
		const timelineScroll = timelineScrollRef.current;
		const selectedTimeLine = selectedTimeLineRef.current;
		if (!timelineScroll || !selectedTimeLine) return;
		const visibleTimelineWidth = timelineScroll.clientWidth - NAME_COLUMN_WIDTH;
		timelineScroll.scrollLeft = Math.max(
			0,
			selectedTimeLine.offsetLeft - NAME_COLUMN_WIDTH - visibleTimelineWidth / 2
		);
	}, [selectedTimestamp, isLoading]);

	if (!selectedDate || !selectedDate.isValid()) {
		return (
			<Typography
				variant="body2"
				color="text.secondary"
			>
				Elige una fecha para ver la disponibilidad de los fumigadores.
			</Typography>
		);
	}

	if (isLoading) {
		return <LinearProgress />;
	}

	if (fumigators.length === 0) {
		return (
			<Typography
				variant="body2"
				color="text.secondary"
			>
				{companyBranchId ? 'No hay fumigadores en esta sucursal.' : 'No hay fumigadores registrados.'}
			</Typography>
		);
	}

	const unassignedOrders = selectedDayOrders.filter((order) => !order.assignedId);

	// Se amplía el rango si hay órdenes fuera del horario habitual (o si la hora elegida lo está).
	// Una orden del día anterior cuenta como hora 0, para que su parte de este día quede a la vista.
	const timelineHours = [
		...selectedDayOrders.map((order) =>
			dayjs(order.date).isSame(selectedDate, 'day') ? dayjs(order.date).hour() : 0
		),
		selectedDate.hour()
	];
	const timelineStartHour = Math.min(DEFAULT_TIMELINE_START_HOUR, ...timelineHours);
	const timelineEndHour = Math.min(24, Math.max(DEFAULT_TIMELINE_END_HOUR, ...timelineHours.map((hour) => hour + 1)));
	const timelineHourMarks = Array.from(
		{ length: timelineEndHour - timelineStartHour },
		(_, hourOffset) => timelineStartHour + hourOffset
	);

	return (
		<Box>
			<Typography
				variant="subtitle2"
				fontWeight={700}
				sx={{ mb: 1, textTransform: 'capitalize' }}
			>
				{selectedDate.format('dddd D [de] MMMM')}
			</Typography>

			<Box
				ref={timelineScrollRef}
				sx={{
					overflow: 'auto',
					maxHeight: TIMELINE_MAX_HEIGHT_PX,
					border: 1,
					borderColor: 'divider',
					borderRadius: 1.5
				}}
			>
				<Box sx={{ position: 'relative', width: 'max-content' }}>
					{/* Encabezado de horas, alineado con la columna de la línea de tiempo. */}
					<Stack
						direction="row"
						// Fijo arriba al desplazarse en vertical, por encima de las órdenes y de la línea de la hora.
						sx={{
							position: 'sticky',
							top: 0,
							zIndex: 3,
							height: HOUR_HEADER_HEIGHT_PX,
							borderBottom: 1,
							borderColor: 'divider',
							bgcolor: 'background.paper'
						}}
					>
						<Box sx={{ ...getStickyNameColumnSx(false), pl: 1.5 }}>
							<Typography
								variant="caption"
								fontWeight={700}
								color="text.secondary"
							>
								Fumigador
							</Typography>
						</Box>
						{timelineHourMarks.map((hourMark) => (
							<Typography
								key={hourMark}
								variant="caption"
								color="text.secondary"
								sx={{ width: HOUR_WIDTH_PX, flexShrink: 0, pl: 0.75, alignSelf: 'center' }}
							>
								{dayjs().hour(hourMark).minute(0).format('h A')}
							</Typography>
						))}
					</Stack>

					{fumigators.map((fumigator) => (
						<FumigatorTimelineRow
							key={fumigator.userId}
							fumigatorName={fumigator.name}
							companyBranchName={fumigator.companyBranchName}
							fumigatorOrders={selectedDayOrders.filter((order) => order.assignedId === fumigator.userId)}
							timelineStartHour={timelineStartHour}
							timelineEndHour={timelineEndHour}
							selectedDate={selectedDate}
							isSelectable
							isSelected={selectedFumigatorId === fumigator.userId}
							// El API no deja asignar a un fumigador sin firma registrada.
							selectionDisabledReason={fumigator.disabled ? 'Sin firma registrada' : undefined}
							// Un solo fumigador por orden: elegir otro reemplaza al anterior; desmarcar lo quita.
							onToggleSelected={() =>
								onSelectedFumigatorIdChange(selectedFumigatorId === fumigator.userId ? '' : fumigator.userId)
							}
							disabled={disabled}
						/>
					))}
					{unassignedOrders.length > 0 ? (
						<FumigatorTimelineRow
							fumigatorName="Sin asignar"
							fumigatorOrders={unassignedOrders}
							timelineStartHour={timelineStartHour}
							timelineEndHour={timelineEndHour}
							selectedDate={selectedDate}
							isSelectable={false}
							isSelected={false}
							onToggleSelected={() => undefined}
						/>
					) : null}

					{/* Hora elegida para la nueva orden, cruzando todas las filas (bajo la columna fija de nombres). */}
					<Box
						ref={selectedTimeLineRef}
						aria-hidden
						sx={{
							position: 'absolute',
							top: 0,
							bottom: 0,
							left: NAME_COLUMN_WIDTH + getTimelineOffsetPx(selectedDate, selectedDate, timelineStartHour),
							zIndex: 1,
							width: 2,
							bgcolor: 'primary.main',
							boxShadow: (theme) => `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
							pointerEvents: 'none'
						}}
					/>
				</Box>
			</Box>
			<Typography
				variant="caption"
				color="text.secondary"
				component="p"
				sx={{ mt: 1 }}
			>
				Marca al fumigador que hará la orden. La línea marca la hora elegida; cada orden se muestra como un
				bloque de una hora.
			</Typography>
		</Box>
	);
}

export default FumigatorsDayTimeline;
