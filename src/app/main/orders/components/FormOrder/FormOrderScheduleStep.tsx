import { FormHelperText, Grid, InputAdornment, Stack, TextField } from '@mui/material';
import { DatePicker, TimePicker } from '@mui/x-date-pickers';
import { CalendarMonth, EventAvailable, Payments } from '@mui/icons-material';
import { Controller, UseFormReturn } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';
import { NumericFormatAdapter } from 'app/shared/components/NumericFormatAdapter/NumericFormatAdapter';
import FormSection from 'app/shared/components/FormSection/FormSection';
import { TIMEZONE } from 'src/app/shared/constants/dateFormat';
import { IFormCreatePest } from './FormOrderProps';
import FumigatorsDayTimeline from './FumigatorsDayTimeline';

interface FormOrderScheduleStepProps {
	formHandler: UseFormReturn<IFormCreatePest>;
	disabled?: boolean;
}

const TIME_STEP_MINUTES = 15;

/**
 * Primera hora que el selector permite el día elegido: hoy, el siguiente intervalo de 15 minutos a partir de
 * ahora; cualquier otro día, las 00:00.
 */
export function getFirstAvailableTime(selectedDay: Dayjs, now: Dayjs = dayjs()): Dayjs {
	const startOfSelectedDay = selectedDay.startOf('day');
	if (!selectedDay.isSame(now, 'day')) return startOfSelectedDay;

	const minutesSinceMidnight = now.diff(now.startOf('day'), 'minute', true);
	const nextSlotMinutes = Math.ceil(minutesSinceMidnight / TIME_STEP_MINUTES) * TIME_STEP_MINUTES;
	return startOfSelectedDay.add(nextSlotMinutes, 'minute');
}

/** Paso 2 de la orden: fecha y hora, la disponibilidad de los fumigadores ese día y el costo. */
function FormOrderScheduleStep(props: FormOrderScheduleStepProps) {
	const { formHandler, disabled } = props;

	const selectedDate = formHandler.watch('date');
	const selectedCompanyBranchId = formHandler.watch('companyBranchId');

	return (
		<Stack spacing={2.5}>
			<FormSection
				icon={<CalendarMonth fontSize="small" />}
				title="Fecha y hora"
				description="Cuándo se realiza el servicio."
			>
				{/* Un solo campo `date`: el día y la hora se editan por separado y se combinan en él. */}
				<Controller
					control={formHandler.control}
					name="date"
					render={({ field, fieldState }) => {
						const hasError = Boolean(fieldState.error?.message);
						const isTodaySelected = !field.value || field.value.isSame(dayjs(), 'day');

						function handleDayChange(selectedDay: Dayjs | null) {
							if (!selectedDay?.isValid()) {
								field.onChange(selectedDay);
								return;
							}
							// Al cambiar de día se elige la primera hora disponible de ese día.
							field.onChange(getFirstAvailableTime(selectedDay));
						}

						function handleTimeChange(selectedTime: Dayjs | null) {
							if (!selectedTime?.isValid() || !field.value) {
								field.onChange(selectedTime);
								return;
							}
							field.onChange(field.value.hour(selectedTime.hour()).minute(selectedTime.minute()));
						}

						return (
							<>
								<Grid
									container
									spacing={2}
								>
									<Grid
										item
										xs={12}
										md={6}
									>
										<DatePicker
											timezone={TIMEZONE}
											label="Fecha *"
											disabled={disabled}
											value={field.value}
											onChange={handleDayChange}
											disablePast
											format="DD/MM/YYYY"
											sx={{ width: '100%' }}
											slotProps={{ textField: { size: 'small', error: hasError } }}
										/>
									</Grid>
									<Grid
										item
										xs={12}
										md={6}
									>
										<TimePicker
											timezone={TIMEZONE}
											label="Hora *"
											disabled={disabled}
											value={field.value}
											onChange={handleTimeChange}
											// MUI valida la hora ignorando el día (`disablePast` bloquearía esas horas en cualquier fecha):
											// solo se limita a partir de ahora si el día elegido es hoy (o aún no hay día, que cae en hoy).
											minTime={isTodaySelected ? dayjs() : undefined}
											ampm
											timeSteps={{ minutes: TIME_STEP_MINUTES }}
											sx={{ width: '100%' }}
											slotProps={{ textField: { size: 'small', error: hasError } }}
										/>
									</Grid>
								</Grid>
								{hasError ? (
									<FormHelperText
										error
										sx={{ pl: 1.7 }}
									>
										{fieldState.error?.message}
									</FormHelperText>
								) : null}
							</>
						);
					}}
				/>
			</FormSection>

			<FormSection
				icon={<EventAvailable fontSize="small" />}
				title="Disponibilidad de fumigadores"
				description="Órdenes de cada fumigador el día elegido; marca a quién se le asigna (obligatorio)."
			>
				<Controller
					control={formHandler.control}
					name="fumigatorId"
					render={({ field, fieldState }) => (
						<>
							<FumigatorsDayTimeline
								selectedDate={selectedDate}
								selectedFumigatorId={field.value}
								onSelectedFumigatorIdChange={field.onChange}
								companyBranchId={selectedCompanyBranchId}
								disabled={disabled}
							/>
							{fieldState.error?.message ? (
								<FormHelperText
									error
									sx={{ pl: 1.7 }}
								>
									{fieldState.error.message}
								</FormHelperText>
							) : null}
						</>
					)}
				/>
			</FormSection>

			<FormSection
				icon={<Payments fontSize="small" />}
				title="Costo"
				description="Precio del servicio."
			>
				<Grid
					container
					spacing={2}
				>
					<Grid
						item
						xs={12}
						md={6}
					>
						<Controller
							control={formHandler.control}
							name="price"
							render={({ field, fieldState }) => (
								<TextField
									{...field}
									size="small"
									disabled={disabled}
									label="Costo"
									fullWidth
									variant="outlined"
									autoComplete="off"
									InputProps={{
										startAdornment: <InputAdornment position="start">$</InputAdornment>,
										// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
										inputComponent: NumericFormatAdapter as any
									}}
									required
									error={Boolean(fieldState.error?.message)}
									helperText={fieldState.error ? fieldState.error.message : 'Precio del servicio'}
								/>
							)}
						/>
					</Grid>
				</Grid>
			</FormSection>
		</Stack>
	);
}

export default FormOrderScheduleStep;
