import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const SalesDashboard = lazy(() => import('./SalesDashboard'));
const FumigatorsPerformanceDashboard = lazy(() => import('./FumigatorsPerformanceDashboard'));
const ProductsAndPestsDashboard = lazy(() => import('./ProductsAndPestsDashboard'));

const DashboardsConfig: IRouteConfig = {
	auth: ['staff', 'admin'],
	routes: [
		{
			path: 'dashboards/sales',
			element: <SalesDashboard />
		},
		{
			path: 'dashboards/fumigators',
			element: <FumigatorsPerformanceDashboard />
		},
		{
			path: 'dashboards/products-and-pests',
			element: <ProductsAndPestsDashboard />
		}
	]
};

export default DashboardsConfig;
