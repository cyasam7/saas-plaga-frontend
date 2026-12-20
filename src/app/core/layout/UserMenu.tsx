import { MouseEvent, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { darken } from '@mui/material/styles';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { Link } from 'react-router-dom';
import { useAuth } from 'src/app/core/auth/AuthRouteProvider';

/** Nombre visible de cada rol de plantilla (`toTemplateRole` en AuthRouteProvider). */
const ROLE_LABEL_BY_TEMPLATE_ROLE: Record<string, string> = {
	admin: 'Super Admin',
	staff: 'Administrador',
	coordinator: 'Coordinador',
	fumigador: 'Fumigador'
};

function UserMenu() {
	const { user } = useAuth();
	const { signOut } = useAuth();
	const [userMenuAnchorElement, setUserMenuAnchorElement] = useState<HTMLElement | null>(null);

	if (!user) {
		return null;
	}

	function handleOpenUserMenu(event: MouseEvent<HTMLElement>) {
		setUserMenuAnchorElement(event.currentTarget);
	}

	function handleCloseUserMenu() {
		setUserMenuAnchorElement(null);
	}

	return (
		<>
			<Button
				className="min-h-40 min-w-40 p-0 md:px-16 md:py-6"
				onClick={handleOpenUserMenu}
				color="inherit"
			>
				<div className="mx-4 hidden flex-col items-end md:flex">
					<Typography
						component="span"
						className="flex font-semibold"
					>
						{user.data.displayName}
					</Typography>
					<Typography
						className="text-11 font-medium"
						color="text.secondary"
					>
						{ROLE_LABEL_BY_TEMPLATE_ROLE[user.role?.toString() ?? ''] ?? user.role?.toString()}
						{user.data.companyBranchName && ` · ${user.data.companyBranchName}`}
					</Typography>
				</div>

				<Avatar
					sx={{
						background: (theme) => darken(theme.palette.background.default, 0.05),
						color: 'text.secondary'
					}}
					className="md:mx-4"
					alt={user.data.displayName}
					src={user.data.photoURL}
				>
					{user.data.displayName?.[0]}
				</Avatar>
			</Button>

			<Popover
				open={Boolean(userMenuAnchorElement)}
				anchorEl={userMenuAnchorElement}
				onClose={handleCloseUserMenu}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
				transformOrigin={{ vertical: 'top', horizontal: 'center' }}
				classes={{ paper: 'py-8' }}
			>
				<MenuItem
					component={Link}
					to="/profile"
					onClick={handleCloseUserMenu}
				>
					<ListItemIcon className="min-w-40">
						<PersonOutlineIcon />
					</ListItemIcon>
					<ListItemText primary="Mi perfil" />
				</MenuItem>
				<MenuItem onClick={() => signOut()}>
					<ListItemIcon className="min-w-40">
						<LogoutIcon />
					</ListItemIcon>
					<ListItemText primary="Cerrar sesión" />
				</MenuItem>
			</Popover>
		</>
	);
}

export default UserMenu;
