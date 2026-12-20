import { BORDERED_PANEL_SX } from './borderedPanel';

/** DataGrid look shared by every list page: bold headers, compact cell padding. The frame comes from `BORDERED_LIST_DATA_GRID_SX`. */
export const LIST_DATA_GRID_SX = {
	border: 0,
	'& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
	'& .MuiDataGrid-cell': { py: 1, px: 1, wordBreak: 'break-word' }
} as const;

/** The grid as the page's card, filling the remaining height of a flex-column page (`h-full`) and scrolling its own rows. */
export const BORDERED_LIST_DATA_GRID_SX = {
	...BORDERED_PANEL_SX,
	minHeight: 400
} as const;
