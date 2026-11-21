import { useState } from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { Add, Engineering, HistoryEdu, NoteAlt, RemoveCircleOutline, Visibility } from '@mui/icons-material';
import SyncLockIcon from '@mui/icons-material/SyncLock';
import { DataGrid, GridActionsCellItem, GridColDef } from '@mui/x-data-grid';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import PageContentCard from 'app/shared/components/PageContentCard/PageContentCard';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';
import SearchField from 'app/shared/components/SearchField/SearchField';
import InitialsAvatar from 'app/shared/components/InitialsAvatar/InitialsAvatar';
import DialogSigner from 'app/shared/components/DialogSigner/DialogSigner';
import ChangePasswordDialog from 'app/shared/components/ChangePasswordDialog/ChangePasswordDialog';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import { LIST_DATA_GRID_SX } from 'src/app/shared/constants/dataGrid';
import useDebounce from 'src/app/shared/hooks/useDebounce';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { fumigatorKeys } from 'src/app/requests/fumigators/keys';
import { IFumigatorsResponse, useQueryFumigators } from 'src/app/requests/fumigators/useQueryFumigators';
import { useMutationDeleteFumigator } from 'src/app/requests/fumigators/useMutationDeleteFumigator';
import { useMutationSaveFumigatorSignature } from 'src/app/requests/fumigators/useMutationSaveFumigatorSignature';

import FumigatorDialog from './components/FumigatorDialog/FumigatorDialog';
import SignatureViewer from './components/SignatureViewer/SignatureViewer';

const FUMIGATOR_FILTER_KEYS = ['search'] as const;
const SEARCH_DEBOUNCE_MS = 400;

function Fumigators() {
	const { openDialog } = useGlobalDialog();
	const { invalidate } = useQueryInvalidator();
	const { filters, setFilters } = useFilterParams(FUMIGATOR_FILTER_KEYS);
	const [isFumigatorDialogOpen, setIsFumigatorDialogOpen] = useState(false);
	// Vacío = alta de fumigador; con id = edición.
	const [editingFumigatorId, setEditingFumigatorId] = useState('');
	const [signingFumigatorId, setSigningFumigatorId] = useState('');
	const [viewedSignatureUrl, setViewedSignatureUrl] = useState('');
	// El cambio de contraseña es del usuario del fumigador (`PATCH /user/change-password/:id`).
	const [passwordUserId, setPasswordUserId] = useState('');

	// La búsqueda espera a que se deje de escribir para no pedir al API en cada tecla.
	const { debounceValue: debouncedSearch } = useDebounce(filters.search, SEARCH_DEBOUNCE_MS);
	const search = (debouncedSearch ?? filters.search).trim();

	const { data: fumigators = [], isLoading } = useQueryFumigators({ search });
	const { mutateAsync: deleteFumigator } = useMutationDeleteFumigator();
	const { mutateAsync: saveFumigatorSignature } = useMutationSaveFumigatorSignature();

	function handleOpenFumigatorDialog(fumigatorId: string) {
		setEditingFumigatorId(fumigatorId);
		setIsFumigatorDialogOpen(true);
	}

	function handleCloseFumigatorDialog() {
		setIsFumigatorDialogOpen(false);
		setEditingFumigatorId('');
	}

	async function handleSubmitSignature(signatureImage: Blob): Promise<void> {
		const signatureFormData = new FormData();
		signatureFormData.append('file', signatureImage, `${signingFumigatorId}-signature.png`);
		try {
			await saveFumigatorSignature({ fumigatorId: signingFumigatorId, formData: signatureFormData });
		} catch {
			// AxiosFetcher ya muestra el error; el diálogo queda abierto para reintentar.
			return;
		}
		invalidate(fumigatorKeys.lists());
		setSigningFumigatorId('');
		displayToast({
			message: 'Firma guardada correctamente',
			anchorOrigin: { horizontal: 'right', vertical: 'top' },
			variant: 'success'
		});
	}

	function handleDeleteFumigator(fumigator: IFumigatorsResponse[number]) {
		openDialog({
			title: 'Eliminar fumigador',
			text: `¿Seguro que deseas eliminar a ${fumigator.name}? También se eliminará su usuario. Esta acción no se puede deshacer.`,
			onAccept: async () => {
				await deleteFumigator({ fumigatorId: fumigator.id });
				invalidate(fumigatorKeys.lists());
				displayToast({
					message: 'Fumigador eliminado correctamente',
					anchorOrigin: { horizontal: 'right', vertical: 'top' },
					variant: 'success'
				});
			}
		});
	}

	const columns: GridColDef<IFumigatorsResponse[number]>[] = [
		{
			field: 'name',
			headerName: 'Nombre',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ row: fumigator }) => (
				<Stack
					direction="row"
					alignItems="center"
					spacing={1.5}
					sx={{ minWidth: 0 }}
				>
					<InitialsAvatar name={fumigator.name} />
					<Typography
						variant="body2"
						fontWeight="medium"
						noWrap
					>
						{fumigator.name}
					</Typography>
				</Stack>
			)
		},
		{
			field: 'phone',
			headerName: 'Teléfono',
			flex: 1,
			minWidth: 130,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ fontVariantNumeric: 'tabular-nums' }}
				>
					{value}
				</Typography>
			)
		},
		{
			field: 'email',
			headerName: 'Correo',
			flex: 1.2,
			minWidth: 180,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Typography
					variant="body2"
					color="text.secondary"
					noWrap
				>
					{value}
				</Typography>
			)
		},
		{
			field: 'companyBranch',
			headerName: 'Sucursal',
			flex: 1,
			minWidth: 140,
			disableColumnMenu: true,
			sortable: false,
			renderCell: ({ row: fumigator }) => (
				<Typography
					variant="body2"
					noWrap
				>
					{fumigator.companyBranch.name}
				</Typography>
			)
		},
		{
			field: 'isActive',
			headerName: 'Estado',
			width: 120,
			disableColumnMenu: true,
			renderCell: ({ value }) => (
				<Chip
					label={value ? 'Activo' : 'Inactivo'}
					color={value ? 'success' : 'default'}
					variant={value ? 'filled' : 'outlined'}
					size="small"
					sx={{ fontWeight: 500 }}
				/>
			)
		},
		{
			field: 'signature',
			headerName: 'Firma',
			width: 170,
			sortable: false,
			disableColumnMenu: true,
			renderCell: ({ row: fumigator }) => {
				if (fumigator.signature) {
					return (
						<Button
							size="small"
							startIcon={<Visibility />}
							onClick={() => setViewedSignatureUrl(fumigator.signature ?? '')}
						>
							Ver
						</Button>
					);
				}
				return (
					<Stack
						direction="row"
						alignItems="center"
						spacing={1}
					>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Sin firma
						</Typography>
						<Button
							size="small"
							startIcon={<Add />}
							onClick={() => setSigningFumigatorId(fumigator.id)}
						>
							Agregar
						</Button>
					</Stack>
				);
			}
		},
		{
			field: 'actions',
			headerName: 'Acciones',
			width: 100,
			disableColumnMenu: true,
			type: 'actions',
			getActions: ({ row: fumigator }) => [
				<GridActionsCellItem
					key="edit"
					label="Editar"
					icon={<NoteAlt />}
					showInMenu
					onClick={() => handleOpenFumigatorDialog(fumigator.id)}
				/>,
				<GridActionsCellItem
					key="change-password"
					label="Cambiar contraseña"
					icon={<SyncLockIcon />}
					showInMenu
					onClick={() => setPasswordUserId(fumigator.userId)}
				/>,
				<GridActionsCellItem
					key="update-signature"
					label="Actualizar firma"
					icon={<HistoryEdu />}
					showInMenu
					onClick={() => setSigningFumigatorId(fumigator.id)}
				/>,
				<GridActionsCellItem
					key="delete"
					label="Eliminar"
					icon={<RemoveCircleOutline color="error" />}
					sx={{ color: 'error.main' }}
					showInMenu
					onClick={() => handleDeleteFumigator(fumigator)}
				/>
			]
		}
	];

	const isEmpty = !isLoading && fumigators.length === 0;

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Fumigadores"
					subtitle="Gestiona los fumigadores, su sucursal y su firma"
					actions={
						<Button
							variant="contained"
							color="primary"
							size="large"
							startIcon={<Add />}
							onClick={() => handleOpenFumigatorDialog('')}
							sx={{ fontWeight: 600 }}
						>
							Nuevo fumigador
						</Button>
					}
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 min-h-0">
					<FumigatorDialog
						open={isFumigatorDialogOpen}
						fumigatorId={editingFumigatorId}
						onClose={handleCloseFumigatorDialog}
					/>
					<DialogSigner
						open={Boolean(signingFumigatorId)}
						onClose={() => setSigningFumigatorId('')}
						onSubmit={handleSubmitSignature}
					/>
					<SignatureViewer
						open={Boolean(viewedSignatureUrl)}
						url={viewedSignatureUrl}
						onClose={() => setViewedSignatureUrl('')}
					/>
					<ChangePasswordDialog
						open={Boolean(passwordUserId)}
						userId={passwordUserId}
						onClose={() => setPasswordUserId('')}
					/>
					<PageContentCard
						filters={
							<SearchField
								placeholder="Buscar por nombre, correo o teléfono"
								ariaLabel="Buscar fumigadores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 } }}
							/>
						}
						footer={
							fumigators.length > 0 && (
								<Typography
									variant="caption"
									color="text.secondary"
								>
									{fumigators.length} {fumigators.length === 1 ? 'fumigador' : 'fumigadores'}
								</Typography>
							)
						}
						sx={{ flex: 1, minHeight: 0 }}
					>
						{isEmpty ? (
							<EmptyState
								icon={Engineering}
								title="Sin fumigadores"
								description={
									search
										? 'No hay fumigadores que coincidan con la búsqueda.'
										: 'Aún no hay fumigadores. Crea el primero con "Nuevo fumigador".'
								}
							/>
						) : (
							<DataGrid
								autoHeight
								hideFooter
								rows={fumigators}
								loading={isLoading}
								columns={columns}
								density="comfortable"
								disableRowSelectionOnClick
								getRowHeight={() => 'auto'}
								sx={LIST_DATA_GRID_SX}
							/>
						)}
					</PageContentCard>
				</div>
			}
		/>
	);
}

export default Fumigators;
