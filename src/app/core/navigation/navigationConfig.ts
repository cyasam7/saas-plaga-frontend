import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PestControlOutlinedIcon from '@mui/icons-material/PestControlOutlined';
import SupervisorAccountOutlinedIcon from '@mui/icons-material/SupervisorAccountOutlined';
import ContactsOutlinedIcon from '@mui/icons-material/ContactsOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import PointOfSaleOutlinedIcon from '@mui/icons-material/PointOfSaleOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { INavItem } from './types';

/**
 * Menú lateral agrupado por para qué se usa cada módulo:
 * Operación (el día a día) → Equipo (quién trabaja) → Empresa (cómo está configurada) → Plataforma (solo Super Admin).
 */
const navigationConfig: INavItem[] = [
	{
		id: 'operations',
		title: 'Operación',
		type: 'group',
		auth: ['staff', 'coordinator'],
		children: [
			{
				id: 'orders-panel',
				title: 'Panel de órdenes',
				type: 'item',
				auth: ['staff', 'coordinator'],
				icon: AssignmentOutlinedIcon,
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
				title: 'Historial de órdenes',
				type: 'item',
				auth: ['staff', 'coordinator'],
				icon: HistoryOutlinedIcon,
				url: '/orders/history'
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
		id: 'team',
		title: 'Equipo',
		type: 'group',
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
		id: 'company',
		title: 'Empresa',
		type: 'group',
		auth: ['staff'],
		children: [
			{
				id: 'company-branches',
				title: 'Sucursales',
				type: 'item',
				icon: StorefrontOutlinedIcon,
				auth: ['staff'],
				url: '/company-branches'
			},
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
