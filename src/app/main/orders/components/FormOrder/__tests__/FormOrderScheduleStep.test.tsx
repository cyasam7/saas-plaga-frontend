import { describe, it, expect } from 'vitest';
import dayjs from 'dayjs';
import { getFirstAvailableTime } from '../FormOrderScheduleStep';

const NOW = dayjs('2026-12-02T10:07:30');

describe('getFirstAvailableTime', () => {
	it('picks the next 15-minute slot from now when the selected day is today', () => {
		expect(getFirstAvailableTime(dayjs('2026-12-02'), NOW).format('YYYY-MM-DD HH:mm')).toBe('2026-12-02 10:15');
	});

	it('keeps now when it already is on a 15-minute slot', () => {
		expect(getFirstAvailableTime(dayjs('2026-12-02'), dayjs('2026-12-02T10:15:00')).format('HH:mm')).toBe('10:15');
	});

	it('picks midnight on any other day', () => {
		expect(getFirstAvailableTime(dayjs('2026-12-05T18:00:00'), NOW).format('YYYY-MM-DD HH:mm')).toBe(
			'2026-12-05 00:00'
		);
	});
});
