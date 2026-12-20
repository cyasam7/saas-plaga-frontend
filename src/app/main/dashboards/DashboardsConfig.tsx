import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const SalesDashboard = lazy(() => import('./sales/SalesDashboard'));
const FumigatorsPerformanceDashboard = lazy(() => import('./FumigatorsPerformanceDashboard'));
const ProductsAndPestsDashboard = lazy(() => import('./ProductsAndPestsDashboard'));

const DashboardsConfig: IRouteConfig = {
	routes: [
		{
			path: 'dashboards/sales',
			auth: ['staff', 'admin', 'coordinator'],
			element: <SalesDashboard />
		},
		{
			path: 'dashboards/fumigators',
			auth: ['staff', 'admin'],
			element: <FumigatorsPerformanceDashboard />
		},
		{
			path: 'dashboards/products-and-pests',
			auth: ['staff', 'admin'],
			element: <ProductsAndPestsDashboard />
		}
	]
};

export default DashboardsConfig;
