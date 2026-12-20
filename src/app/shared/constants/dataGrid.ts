/** DataGrid look shared by every list page: no own border (the PageContentCard has one), bold headers, compact cell padding. */
export const LIST_DATA_GRID_SX = {
	border: 0,
	'& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
	'& .MuiDataGrid-cell': { py: 1, px: 1, wordBreak: 'break-word' }
} as const;

/** The grid as the page's card: bordered, paper background, fills the remaining height of a flex-column page (`h-full`). */
export const BORDERED_LIST_DATA_GRID_SX = {
	flex: 1,
	minHeight: 400,
	border: 1,
	borderColor: 'divider',
	borderRadius: 2,
	backgroundColor: 'background.paper'
} as const;
