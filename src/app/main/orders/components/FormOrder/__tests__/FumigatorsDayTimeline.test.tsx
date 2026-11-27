import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import dayjs from 'dayjs';
import FumigatorsDayTimeline from '../FumigatorsDayTimeline';
import { EStatusOrder } from 'src/app/requests/orders/types';

const SELECTED_DATE = dayjs('2026-12-02T10:00:00');

vi.mock('src/app/requests/orders/useQueryFumigatorsToAssignOrder', () => ({
	useQueryFumigatorsToAssignOrder: () => ({
		data: [
			{ userId: 'fumigator-busy', name: 'Ana Ocupada', companyBranchId: 'branch-main', companyBranchName: 'Matriz', disabled: false },
			{ userId: 'fumigator-free', name: 'Luis Libre', companyBranchId: 'branch-north', companyBranchName: 'Norte', disabled: false },
			{ userId: 'fumigator-no-signature', name: 'Eva Sinfirma', companyBranchId: 'branch-main', companyBranchName: 'Matriz', disabled: true },
			{ userId: 'fumigator-night', name: 'Noé Nocturno', companyBranchId: 'branch-main', companyBranchName: 'Matriz', disabled: false }
		],
		isLoading: false
	})
}));

vi.mock('src/app/requests/orders/useQueryFumigatorsDaySchedule', () => ({
	useQueryFumigatorsDaySchedule: () => ({
		data: {
			orders: [
				{
					id: 'order-same-day',
					date: '2026-12-02T10:30:00',
					folio: 'F-1',
					clientName: 'Cliente Uno',
					clientAddress: 'Calle 1',
					status: EStatusOrder.ASSIGNED,
					assignedId: 'fumigator-busy',
					assignedName: 'Ana Ocupada'
				},
				{
					id: 'order-previous-day-late',
					date: '2026-12-01T23:30:00',
					folio: 'F-0',
					clientName: 'Cliente Noche',
					clientAddress: 'Calle 0',
					status: EStatusOrder.ASSIGNED,
					assignedId: 'fumigator-night',
					assignedName: 'Noé Nocturno'
				},
				{
					id: 'order-other-day',
					date: '2026-12-03T10:00:00',
					folio: 'F-2',
					clientName: 'Cliente Dos',
					clientAddress: 'Calle 2',
					status: EStatusOrder.ASSIGNED,
					assignedId: 'fumigator-free',
					assignedName: 'Luis Libre'
				}
			]
		},
		isLoading: false
	})
}));

describe('FumigatorsDayTimeline', () => {
	it('asks for a date before showing availability', () => {
		render(<FumigatorsDayTimeline
				selectedDate={null}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={vi.fn()}
				companyBranchId=""
			/>);

		expect(screen.getByText(/Elige una fecha/)).toBeInTheDocument();
	});

	it('shows one row per fumigator with only the orders of the selected day', () => {
		render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={vi.fn()}
				companyBranchId=""
			/>
		);

		expect(screen.getByText('Ana Ocupada')).toBeInTheDocument();
		expect(screen.getAllByText('Matriz').length).toBeGreaterThan(0);
		expect(screen.getByText('Ocupado cerca de esa hora')).toBeInTheDocument();
		expect(screen.getByText('10:30')).toBeInTheDocument();
		// The other fumigator's order is on another day, so they are free.
		expect(screen.getByText('Luis Libre')).toBeInTheDocument();
		expect(screen.getByText('Libre todo el día')).toBeInTheDocument();
	});

	it('selects one fumigator for the order and unselects it on a second click', () => {
		const handleSelectedFumigatorIdChange = vi.fn();
		const { rerender } = render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={handleSelectedFumigatorIdChange}
				companyBranchId=""
			/>
		);

		fireEvent.click(screen.getByLabelText('Asignar a Luis Libre'));
		expect(handleSelectedFumigatorIdChange).toHaveBeenLastCalledWith('fumigator-free');

		rerender(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId="fumigator-free"
				onSelectedFumigatorIdChange={handleSelectedFumigatorIdChange}
				companyBranchId=""
			/>
		);
		expect(screen.getByLabelText('Asignar a Luis Libre')).toBeChecked();
		expect(screen.getByLabelText('Asignar a Ana Ocupada')).not.toBeChecked();

		fireEvent.click(screen.getByLabelText('Asignar a Luis Libre'));
		expect(handleSelectedFumigatorIdChange).toHaveBeenLastCalledWith('');
	});

	it('does not let a fumigator without signature be selected', () => {
		render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={vi.fn()}
				companyBranchId=""
			/>
		);

		expect(screen.getByLabelText('Asignar a Eva Sinfirma')).toBeDisabled();
		expect(screen.getByText('Sin firma registrada')).toBeInTheDocument();
	});

	it('blocks a fumigator who already has an order near the selected time', () => {
		render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={vi.fn()}
				companyBranchId=""
			/>
		);

		// Ana has an order at 10:30 and the new order is at 10:00.
		expect(screen.getByLabelText('Asignar a Ana Ocupada')).toBeDisabled();
		expect(screen.getByLabelText('Asignar a Luis Libre')).toBeEnabled();
	});

	it('clears the selection when the selected fumigator is busy at the selected time', () => {
		const handleSelectedFumigatorIdChange = vi.fn();
		render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId="fumigator-busy"
				onSelectedFumigatorIdChange={handleSelectedFumigatorIdChange}
				companyBranchId=""
			/>
		);

		expect(handleSelectedFumigatorIdChange).toHaveBeenCalledWith('');
	});

	it('blocks at midnight a fumigator whose order of the previous day runs past midnight', () => {
		render(
			<FumigatorsDayTimeline
				selectedDate={dayjs('2026-12-02T00:00:00')}
				selectedFumigatorId=""
				onSelectedFumigatorIdChange={vi.fn()}
				companyBranchId=""
			/>
		);

		expect(screen.getByLabelText('Asignar a Noé Nocturno')).toBeDisabled();
		expect(screen.getByText('01/12 23:30')).toBeInTheDocument();
	});

	it('shows only the fumigators of the company branch picked by an administrator', () => {
		const handleSelectedFumigatorIdChange = vi.fn();
		render(
			<FumigatorsDayTimeline
				selectedDate={SELECTED_DATE}
				selectedFumigatorId="fumigator-free"
				onSelectedFumigatorIdChange={handleSelectedFumigatorIdChange}
				companyBranchId="branch-main"
			/>
		);

		expect(screen.getByText('Ana Ocupada')).toBeInTheDocument();
		expect(screen.queryByText('Luis Libre')).not.toBeInTheDocument();
		// Luis was selected but belongs to another branch, so the selection is cleared.
		expect(handleSelectedFumigatorIdChange).toHaveBeenCalledWith('');
	});
});
