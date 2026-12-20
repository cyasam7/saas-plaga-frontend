import BugReportOutlined from '@mui/icons-material/BugReportOutlined';
import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';

function ProductsAndPestsDashboard() {
	return (
		<PageLayout
			header={
				<SimpleHeader
					title="Productos y plagas"
					subtitle="Productos aplicados y plagas atendidas"
				/>
			}
			content={
				<div className="flex w-full flex-1 flex-col p-16 sm:p-24">
					<EmptyState
						icon={BugReportOutlined}
						title="Próximamente"
						description="Aquí verás las métricas de este tablero."
					/>
				</div>
			}
		/>
	);
}

export default ProductsAndPestsDashboard;
