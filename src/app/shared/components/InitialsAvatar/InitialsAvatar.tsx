import { Avatar } from '@mui/material';

interface InitialsAvatarProps {
	name: string;
}

const AVATAR_COLORS = [
	{ background: '#d5ebe4', text: '#1f5c4a' },
	{ background: '#fbe3c4', text: '#8a5a14' },
	{ background: '#dde6fb', text: '#2c4a8a' },
	{ background: '#f6dbe6', text: '#8a2c55' },
	{ background: '#e6def7', text: '#55358a' },
	{ background: '#dff1d0', text: '#3f6b1f' }
];

/** Small avatar with up to two initials ("Juan Pérez" → "JP"), used in grid cells. The same name always gets the same color. */
function InitialsAvatar({ name }: InitialsAvatarProps) {
	const initials = name
		.split(' ')
		.filter(Boolean)
		.map((word) => word[0])
		.slice(0, 2)
		.join('')
		.toUpperCase();
	const nameHash = [...name].reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) % 1000003, 0);
	const avatarColor = AVATAR_COLORS[nameHash % AVATAR_COLORS.length];

	return (
		<Avatar
			sx={{
				width: 28,
				height: 28,
				fontSize: 11,
				fontWeight: 600,
				bgcolor: avatarColor.background,
				color: avatarColor.text
			}}
		>
			{initials}
		</Avatar>
	);
}

export default InitialsAvatar;
