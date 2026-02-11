import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, CircularProgress } from '@mui/material';

const ProtectedRoute = ({ children, allowedLevels }) => {
  const { currentUser, userData, loading } = useAuth();
  const location = useLocation();

  // 1. Enquanto a autenticação está sendo verificada, exibe um spinner.
  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }

  // 2. Se não houver usuário logado, redireciona para a página de login.
  // Esta é a verificação principal para proteger as rotas.
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Se o usuário estiver logado, mas os dados dele ainda não foram carregados, exibe o spinner.
  if (!userData) {
      return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }

  const userLevel = String(userData.nivel);

  // 4. Regra específica para Nível 1: só pode acessar o /chat.
  if (userLevel === '1' && location.pathname !== '/chat') {
    return <Navigate to="/chat" replace />;
  }

  // 5. Verifica se o usuário tem o nível de acesso permitido para a rota.
  if (allowedLevels && !allowedLevels.includes(userLevel)) {
    // Se não tiver, redireciona para a página inicial padrão dele (que já foi tratada para o Nível 1).
    return <Navigate to="/" replace />;
  }

  // 6. Se todas as verificações passarem, renderiza a página solicitada.
  return children;
};

export default ProtectedRoute;
