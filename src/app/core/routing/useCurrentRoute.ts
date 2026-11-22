import { matchRoutes, useLocation } from 'react-router-dom';
import { IRouteItem } from './types';

export function useCurrentRoute(routes: IRouteItem[]): IRouteItem | undefined {
	const { pathname } = useLocation();
	const matchedRoutes = matchRoutes(routes, pathname);

	return matchedRoutes?.[0]?.route as IRouteItem | undefined;
}
