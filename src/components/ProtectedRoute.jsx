import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, CircularProgress, Typography } from '@mui/material';

const ProtectedRoute = ({ children, allowedLevels }) => {
  const { currentUser, userData, loading } = useAuth();
  const location = useLocation();

  // Aguarda o fim do carregamento inicial e a existência dos dados do usuário.
  if (loading || !userData) { 
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Carregando...</Typography>
      </Box>
    );
  }

  // Se não houver um usuário logado, redireciona para o login.
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userLevel = String(userData.nivel);
  const isAllowed = allowedLevels.includes(userLevel);

  if (isAllowed) {
    // Se o usuário tem permissão, renderiza a página.
    return children; 
  } else {
    // Se o usuário NÃO tem permissão, redireciona para sua página padrão.
    // Isso corrige o loop infinito e implementa o redirecionamento pós-login.
    if (userLevel === '1') {
      return <Navigate to="/chat" replace />;
    }
    
    // Para qualquer outro usuário não autorizado (ex: nível 2 em /admin),
    // o redirecionamos para a página inicial.
    return <Navigate to="/" replace />;
  }
};

export default ProtectedRoute;
