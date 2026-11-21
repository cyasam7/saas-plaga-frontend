import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const Coordinators = lazy(() => import('./Coordinators'));

const CoordinatorsConfig: IRouteConfig = {
	auth: ['staff', 'admin'],
	routes: [
		{
			path: 'coordinators',
			element: <Coordinators />
		}
	]
};

export default CoordinatorsConfig;
