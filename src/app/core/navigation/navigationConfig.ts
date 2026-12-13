import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PestControlOutlinedIcon from '@mui/icons-material/PestControlOutlined';
import SupervisorAccountOutlinedIcon from '@mui/icons-material/SupervisorAccountOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import ContactsOutlinedIcon from '@mui/icons-material/ContactsOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import PointOfSaleOutlinedIcon from '@mui/icons-material/PointOfSaleOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { INavItem } from './types';

/**
 * Menú lateral agrupado por para qué se usa cada módulo:
 * Operación (el día a día) → Empresa (quién trabaja y cómo está configurada) → Plataforma (solo Super Admin).
 */
const navigationConfig: INavItem[] = [
	{
		id: 'operations',
		title: 'Operación',
		type: 'group',
		auth: ['staff', 'coordinator'],
		children: [
			{
				id: 'orders',
				title: 'Órdenes',
				type: 'collapse',
				icon: AssignmentOutlinedIcon,
				auth: ['staff', 'coordinator'],
				children: [
					{
						id: 'orders-panel',
						title: 'Panel de órdenes',
						type: 'item',
						auth: ['staff', 'coordinator'],
						icon: ListAltOutlinedIcon,
						url: '/orders',
						// Sin `end`, también se marcaría activo en /orders/calendar y /orders/history.
						end: true
					},
					{
						id: 'orders-calendar',
						title: 'Calendario',
						type: 'item',
						auth: ['staff', 'coordinator'],
						icon: CalendarMonthOutlinedIcon,
						url: '/orders/calendar'
					},
					{
						id: 'orders-history',
						title: 'Historial',
						type: 'item',
						auth: ['staff', 'coordinator'],
						icon: HistoryOutlinedIcon,
						url: '/orders/history'
					}
				]
			},
			{
				id: 'cash-closing',
				title: 'Cortes de caja',
				type: 'item',
				auth: ['staff', 'coordinator'],
				icon: PointOfSaleOutlinedIcon,
				url: '/cash-closing'
			},
			{
				id: 'clients',
				title: 'Clientes',
				type: 'item',
				auth: ['staff', 'coordinator'],
				icon: ContactsOutlinedIcon,
				url: '/clients'
			}
		]
	},
	{
		id: 'company',
		title: 'Empresa',
		type: 'group',
		auth: ['staff'],
		children: [
			{
				id: 'team',
				title: 'Usuarios',
				type: 'collapse',
				icon: GroupOutlinedIcon,
				auth: ['staff'],
				children: [
					{
						id: 'fumigators',
						title: 'Fumigadores',
						type: 'item',
						icon: PestControlOutlinedIcon,
						auth: ['staff'],
						url: '/fumigators'
					},
					{
						id: 'coordinators',
						title: 'Coordinadores',
						type: 'item',
						icon: SupervisorAccountOutlinedIcon,
						auth: ['staff'],
						url: '/coordinators'
					},
					{
						id: 'users',
						title: 'Administradores',
						type: 'item',
						icon: AdminPanelSettingsOutlinedIcon,
						auth: ['staff'],
						url: '/users'
					}
				]
			},
			{
				id: 'company-branches',
				title: 'Sucursales',
				type: 'item',
				icon: StorefrontOutlinedIcon,
				auth: ['staff'],
				url: '/company-branches'
			},
			{
				id: 'settings',
				title: 'Configuración',
				type: 'collapse',
				icon: SettingsOutlinedIcon,
				auth: ['staff'],
				children: [
					{
						id: 'catalogs',
						title: 'Catálogos de servicio',
						type: 'item',
						auth: ['staff'],
						icon: CategoryOutlinedIcon,
						url: '/catalogs'
					},
					{
						id: 'report-design',
						title: 'Diseño de reportes',
						type: 'item',
						auth: ['staff'],
						icon: DescriptionOutlinedIcon,
						url: '/configuration/reports'
					}
				]
			}
		]
	},
	{
		id: 'platform',
		title: 'Plataforma',
		type: 'group',
		auth: ['admin'],
		children: [
			{
				id: 'membership',
				title: 'Membresías',
				type: 'item',
				icon: CardMembershipOutlinedIcon,
				auth: ['admin'],
				url: '/membership'
			}
		]
	}
];

export default navigationConfig;
