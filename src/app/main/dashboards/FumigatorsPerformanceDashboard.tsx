import EngineeringOutlined from '@mui/icons-material/EngineeringOutlined';
import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';

function FumigatorsPerformanceDashboard() {
	return (
		<PageLayout
			header={
				<SimpleHeader
					title="Desempeño de fumigadores"
					subtitle="Órdenes realizadas y resultados de cada fumigador"
				/>
			}
			content={
				<div className="flex w-full flex-1 flex-col p-16 sm:p-24">
					<EmptyState
						icon={EngineeringOutlined}
						title="Próximamente"
						description="Aquí verás las métricas de este tablero."
					/>
				</div>
			}
		/>
	);
}

export default FumigatorsPerformanceDashboard;
