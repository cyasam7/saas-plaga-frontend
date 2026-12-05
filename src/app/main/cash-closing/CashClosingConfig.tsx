import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const CashClosings = lazy(() => import('./CashClosings'));

const CashClosingConfig: IRouteConfig = {
	routes: [
		{
			path: 'cash-closing',
			auth: ['staff', 'admin', 'coordinator'],
			element: <CashClosings />
		}
	]
};

export default CashClosingConfig;
