/** Frame for a page's main content (a grid, table or empty state): bordered, rounded, paper background, fills the remaining height of a flex-column page. */
export const BORDERED_PANEL_SX = {
	flex: 1,
	border: 1,
	borderColor: 'divider',
	borderRadius: 2,
	backgroundColor: 'background.paper'
} as const;
