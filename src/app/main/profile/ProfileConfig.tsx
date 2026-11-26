import { lazy } from 'react';
import { IRouteConfig } from 'app/core/routing/types';

const ProfilePage = lazy(() => import('./ProfilePage'));

const ProfileConfig: IRouteConfig = {
	auth: ['admin', 'staff', 'coordinator'],
	routes: [
		{
			path: 'profile',
			element: <ProfilePage />
		}
	]
};

export default ProfileConfig;
