import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import theme from './theme';
import Layout from './components/Layout'; 
import Home from './pages/Home';
import KeyDetails from './pages/KeyDetails';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/Chat';
import UserManagement from './pages/UserManagement';
import Approval from './pages/Approval';
import ProtectedRoute from './components/ProtectedRoute';

// Componente para agrupar rotas que compartilham o mesmo layout
const LayoutWrapper = () => (
  <Layout>
    <Outlet />
  </Layout>
);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Rotas agrupadas com o Layout principal */}
          <Route element={<LayoutWrapper />}>

            {/* Rota para Nível 1, 2 e 3 */}
            <Route 
              path="/chat" 
              element={
                <ProtectedRoute allowedLevels={['1', '2', '3']}>
                  <ChatPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas para Nível 2 e 3 */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute allowedLevels={['2', '3']}>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute allowedLevels={['2', '3']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/key/:id" 
              element={
                <ProtectedRoute allowedLevels={['2', '3']}>
                  <KeyDetails />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/approval" 
              element={
                <ProtectedRoute allowedLevels={['2', '3']}>
                  <Approval />
                </ProtectedRoute>
              }
            />

            {/* Rotas exclusivas para Nível 3 (Admin) */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute allowedLevels={['3']}>
                  <Admin />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/users" 
              element={
                <ProtectedRoute allowedLevels={['3']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />

          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
