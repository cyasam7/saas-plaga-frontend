import { useState } from 'react';
import { Button } from '@mui/material';
import { Add } from '@mui/icons-material';

import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import SearchField from 'app/shared/components/SearchField/SearchField';
import DialogSigner from 'app/shared/components/DialogSigner/DialogSigner';
import ChangePasswordDialog from 'app/shared/components/ChangePasswordDialog/ChangePasswordDialog';
import { useGlobalDialog } from 'app/shared/components/GlobalDialog/GlobalDialogContext';
import { displayToast } from 'app/core/feedback/toast';
import useDebounce from 'src/app/shared/hooks/useDebounce';
import useFilterParams from 'src/app/shared/hooks/useFilterParams';
import useQueryInvalidator from 'src/app/shared/hooks/useQueryInvalidator';
import { fumigatorKeys } from 'src/app/requests/fumigators/keys';
import { IFumigatorsResponse, useQueryFumigators } from 'src/app/requests/fumigators/useQueryFumigators';
import { useMutationDeleteFumigator } from 'src/app/requests/fumigators/useMutationDeleteFumigator';
import { useMutationSaveFumigatorSignature } from 'src/app/requests/fumigators/useMutationSaveFumigatorSignature';

import FumigatorDialog from './components/FumigatorDialog/FumigatorDialog';
import SignatureViewer from './components/SignatureViewer/SignatureViewer';
import FumigatorsTable from './components/FumigatorsTable/FumigatorsTable';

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
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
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
					<FumigatorsTable
						filters={
							<SearchField
								placeholder="Buscar por nombre, correo o teléfono"
								ariaLabel="Buscar fumigadores"
								value={filters.search}
								onChange={(nextSearch) => setFilters({ search: nextSearch })}
								sx={{ width: { xs: '100%', sm: 300 }, mb: 2 }}
							/>
						}
						fumigators={fumigators}
						isLoading={isLoading}
						hasSearch={Boolean(search)}
						onEditFumigator={handleOpenFumigatorDialog}
						onChangePassword={setPasswordUserId}
						onSignFumigator={setSigningFumigatorId}
						onViewSignature={setViewedSignatureUrl}
						onDeleteFumigator={handleDeleteFumigator}
					/>
				</div>
			}
		/>
	);
}

export default Fumigators;
