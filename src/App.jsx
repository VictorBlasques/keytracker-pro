import React from 'react';
import { Routes, Route, Link as RouterLink, Navigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, ThemeProvider, CssBaseline } from '@mui/material';
import { 
    Add as AddIcon, 
    ExitToApp as ExitToAppIcon,
    Dashboard as DashboardIcon
} from '@mui/icons-material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { auth } from './firebase';
import { signOut } from "firebase/auth";
import theme from './theme'; // Importa o novo tema

import Home from './pages/Home';
import KeyDetails from './pages/KeyDetails';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Normaliza os estilos e aplica a cor de fundo */} 
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

function MainApp() {
  const { currentUser } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="App">
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Button component={RouterLink} to="/" color="inherit">
              KeyTracker Pro
            </Button>
          </Typography>
          
          {currentUser && (
            <>
              <Button component={RouterLink} to="/dashboard" color="inherit" startIcon={<DashboardIcon />}>
                Dashboard
              </Button>
              <Button component={RouterLink} to="/admin" color="inherit" startIcon={<AddIcon />}>
                Adicionar Chave
              </Button>
              <Button color="inherit" onClick={handleLogout} startIcon={<ExitToAppIcon />}>
                Sair
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Box sx={{ mt: 4, mb: 4, padding: { xs: 2, sm: 3 } }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/key/:id" element={<ProtectedRoute><KeyDetails /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
      </Box>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default App;
