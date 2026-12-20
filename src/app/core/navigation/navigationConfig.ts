import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import ContactsOutlinedIcon from '@mui/icons-material/ContactsOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import PointOfSaleOutlinedIcon from '@mui/icons-material/PointOfSaleOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { INavItem } from './types';

/**
 * Menú lateral agrupado por para qué se usa cada módulo:
 * Operación (el día a día) → Métricas (cómo va el negocio) → Empresa (quién trabaja y cómo está configurada) → Plataforma (solo Super Admin).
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
						url: '/orders',
						// Sin `end`, también se marcaría activo en /orders/calendar y /orders/history.
						end: true
					},
					{
						id: 'orders-calendar',
						title: 'Calendario',
						type: 'item',
						auth: ['staff', 'coordinator'],
						url: '/orders/calendar'
					},
					{
						id: 'orders-history',
						title: 'Historial',
						type: 'item',
						auth: ['staff', 'coordinator'],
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
				type: 'collapse',
				icon: ContactsOutlinedIcon,
				auth: ['staff', 'coordinator'],
				children: [
					{
						id: 'clients-business',
						title: 'Empresas',
						type: 'item',
						auth: ['staff', 'coordinator'],
						url: '/clients/business'
					},
					{
						id: 'clients-individual',
						title: 'Residenciales',
						type: 'item',
						auth: ['staff', 'coordinator'],
						url: '/clients/individual'
					}
				]
			}
		]
	},
	{
		id: 'dashboards',
		title: 'Métricas',
		type: 'group',
		auth: ['staff', 'coordinator'],
		children: [
			{
				id: 'dashboards-sales',
				title: 'Ventas',
				type: 'item',
				icon: TrendingUpOutlinedIcon,
				auth: ['staff', 'coordinator'],
				url: '/dashboards/sales'
			},
			{
				id: 'dashboards-fumigators',
				title: 'Desempeño de fumigadores',
				type: 'item',
				icon: EngineeringOutlinedIcon,
				auth: ['staff'],
				url: '/dashboards/fumigators'
			},
			{
				id: 'dashboards-products-and-pests',
				title: 'Productos y plagas',
				type: 'item',
				icon: BugReportOutlinedIcon,
				auth: ['staff'],
				url: '/dashboards/products-and-pests'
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
						auth: ['staff'],
						url: '/fumigators'
					},
					{
						id: 'coordinators',
						title: 'Coordinadores',
						type: 'item',
						auth: ['staff'],
						url: '/coordinators'
					},
					{
						id: 'users',
						title: 'Administradores',
						type: 'item',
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
						url: '/catalogs'
					},
					{
						id: 'report-design',
						title: 'Diseño de reportes',
						type: 'item',
						auth: ['staff'],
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
