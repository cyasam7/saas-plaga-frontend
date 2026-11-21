import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const Fumigators = lazy(() => import('./Fumigators'));

const FumigatorsConfig: IRouteConfig = {
	auth: ['staff', 'admin'],
	routes: [
		{
			path: 'fumigators',
			element: <Fumigators />
		}
	]
};

export default FumigatorsConfig;
