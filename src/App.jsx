import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DbProvider } from './context/DbContext';
import PortfolioLayout from './views/portfolio/PortfolioLayout';
import Login from './views/admin/Login';
import DashboardLayout from './views/admin/DashboardLayout';

function App() {
  return (
    <DbProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Portfolio Route */}
          <Route path="/" element={<PortfolioLayout />} />

          {/* Secure Admin Login Path */}
          <Route path="/admin" element={<Login />} />

          {/* Protected Admin Console Dashboard View */}
          <Route path="/admin/dashboard" element={<DashboardLayout />} />

          {/* Wildcard Fallback Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DbProvider>
  );
}

export default App;
