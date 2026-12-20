import React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Paper from '@mui/material/Paper';
import { BORDERED_PANEL_SX } from 'src/app/shared/constants/borderedPanel';
import PageLayout from 'app/core/page/PageLayout';

import TabPanel from './components/TabPanel';
import ApplicationTypes from './components/ApplicationTypes';
import ServiceTypes from './components/ServiceTypes';
import Products from './components/products/Products';
import PestTypes from './components/PestTypes';
import SimpleHeader from 'app/shared/components/SimpleHeader';
import useTabParam from 'src/app/shared/hooks/useTabParam';


const CATALOG_TABS = ['service-types', 'application-types', 'products', 'pest-types'] as const;

export default function CatalogsV2() {
	const [activeTab, setActiveTab] = useTabParam(CATALOG_TABS);
	const tabValue = CATALOG_TABS.indexOf(activeTab);

	const handleTabChange = (_event: React.SyntheticEvent, newTabIndex: number) => {
		setActiveTab(CATALOG_TABS[newTabIndex]);
	};

	return (
		<PageLayout
			scroll="content"
			header={
				<SimpleHeader
					title="Catálogos"
					subtitle="Gestiona los catálogos del sistema: tipos de servicio, tipos de aplicación, productos y plagas"
				/>
			}
			content={
				<div className="p-16 sm:p-24 w-full flex flex-col flex-1 h-full">
					<Tabs
						value={tabValue}
						onChange={handleTabChange}
						variant="scrollable"
						scrollButtons={false}
						aria-label="catálogos tabs"
						sx={{ mb: 2 }}
					>
						<Tab label="Tipos de Servicio" />
						<Tab label="Tipos de Aplicación" />
						<Tab label="Productos y Dosis" />
						<Tab label="Tipos de Plagas" />
					</Tabs>
					<Paper
						elevation={0}
						sx={{ ...BORDERED_PANEL_SX, minHeight: 0, overflowY: 'auto', p: { xs: 2, sm: 3 } }}
					>
						<TabPanel value={tabValue} index={0}>
							<ServiceTypes />
						</TabPanel>
						<TabPanel value={tabValue} index={1}>
							<ApplicationTypes />
						</TabPanel>
						<TabPanel value={tabValue} index={2}>
							<Products />
						</TabPanel>
						<TabPanel value={tabValue} index={3}>
							<PestTypes />
						</TabPanel>
					</Paper>
				</div>
			}
		/>
	);
}
