import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import PageLayout from 'app/core/page/PageLayout';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import EmptyState from 'app/shared/components/EmptyState/EmptyState';

function SalesDashboard() {
	return (
		<PageLayout
			header={
				<SimpleHeader
					title="Ventas"
					subtitle="Ingresos y órdenes cobradas en el periodo"
				/>
			}
			content={
				<div className="flex w-full flex-1 flex-col p-16 sm:p-24">
					<EmptyState
						icon={TrendingUpOutlined}
						title="Próximamente"
						description="Aquí verás las métricas de este tablero."
					/>
				</div>
			}
		/>
	);
}

export default SalesDashboard;
