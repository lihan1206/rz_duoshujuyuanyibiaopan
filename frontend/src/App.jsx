import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Dashboards from './pages/Dashboards';
import DataSources from './pages/DataSources';
import Analysis from './pages/Analysis/index';
import Settings from './pages/Settings/index';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboards" replace />} />
        <Route path="dashboards" element={<Dashboards />} />
        <Route path="data-sources" element={<DataSources />} />
        <Route path="analysis" element={<Analysis />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
};

export default App;
