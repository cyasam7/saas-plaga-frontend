import { describe, expect, it } from 'vitest';
import { filterNavigationByRole } from '../Navigation';
import { INavItem } from '../types';
import navigationConfig from '../navigationConfig';

const navItems: INavItem[] = [
	{
		id: 'users-group',
		title: 'Usuarios',
		type: 'group',
		children: [
			{ id: 'membership', title: 'Membresías', type: 'item', url: '/membership', auth: ['admin'] },
			{ id: 'clients', title: 'Clientes', type: 'item', url: '/clients', auth: ['staff'] }
		]
	},
	{
		id: 'orders-group',
		title: 'Ordenes',
		type: 'group',
		auth: ['staff'],
		children: [{ id: 'orders', title: 'Registradas', type: 'item', url: '/orders', auth: ['staff'] }]
	}
];

function getVisibleIds(visibleNavItems: INavItem[]): string[] {
	return visibleNavItems.flatMap((navItem) => [navItem.id, ...getVisibleIds(navItem.children ?? [])]);
}

describe('filterNavigationByRole', () => {
	it('shows staff only the items their role allows', () => {
		expect(getVisibleIds(filterNavigationByRole(navItems, ['staff']))).toEqual([
			'users-group',
			'clients',
			'orders-group',
			'orders'
		]);
	});

	it('shows the coordinator the clients and orders of the real sidebar, not users or settings', () => {
		expect(getVisibleIds(filterNavigationByRole(navigationConfig, ['coordinator']))).toEqual([
			'operations',
			'orders-panel',
			'orders-calendar',
			'orders-history',
			'clients'
		]);
	});

	it('drops groups left without visible children', () => {
		expect(getVisibleIds(filterNavigationByRole(navItems, ['admin']))).toEqual(['users-group', 'membership']);
	});
});
