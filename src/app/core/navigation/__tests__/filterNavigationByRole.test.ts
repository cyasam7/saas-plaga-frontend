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

	it('shows the coordinator the clients, orders and sales metrics of the real sidebar, not users or settings', () => {
		expect(getVisibleIds(filterNavigationByRole(navigationConfig, ['coordinator']))).toEqual([
			'operations',
			'orders',
			'orders-panel',
			'orders-calendar',
			'orders-history',
			'cash-closing',
			'clients',
			'clients-business',
			'clients-individual',
			'dashboards',
			'dashboards-sales'
		]);
	});

	it('drops collapses left without visible children', () => {
		const navItemsWithCollapse: INavItem[] = [
			{
				id: 'company',
				title: 'Empresa',
				type: 'group',
				children: [
					{
						id: 'team',
						title: 'Usuarios',
						type: 'collapse',
						children: [{ id: 'users', title: 'Administradores', type: 'item', url: '/users', auth: ['staff'] }]
					},
					{ id: 'membership', title: 'Membresías', type: 'item', url: '/membership', auth: ['admin'] }
				]
			}
		];

		expect(getVisibleIds(filterNavigationByRole(navItemsWithCollapse, ['admin']))).toEqual(['company', 'membership']);
	});

	it('drops groups left without visible children', () => {
		expect(getVisibleIds(filterNavigationByRole(navItems, ['admin']))).toEqual(['users-group', 'membership']);
	});
});
