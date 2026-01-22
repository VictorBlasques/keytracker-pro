import React from 'react';
import { Routes, Route, Link as RouterLink, Navigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Add as AddIcon, ExitToApp as ExitToAppIcon } from '@mui/icons-material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { auth } from './firebase';
import { signOut } from "firebase/auth";

import Home from './pages/Home';
import KeyDetails from './pages/KeyDetails';
import Admin from './pages/Admin';
import Login from './pages/Login';

// O Chatbot não é mais importado globalmente
// import Chatbot from './components/Chatbot';
// import './styles/Chatbot.css';

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

function MainApp() {
  const { currentUser } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="App">
      <AppBar position="static" color="default">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Button component={RouterLink} to="/" color="inherit">
              KeyTracker Pro
            </Button>
          </Typography>
          {currentUser && (
            <Button component={RouterLink} to="/admin" color="inherit" startIcon={<AddIcon />}>
              Adicionar Chave
            </Button>
          )}
          {currentUser && (
            <Button color="inherit" onClick={handleLogout} startIcon={<ExitToAppIcon />}>
              Sair
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Box sx={{ mt: 4, mb: 4, padding: { xs: 2, sm: 3 } }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/key/:id" 
            element={
              <ProtectedRoute>
                <KeyDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Box>

      {/* O Chatbot e seu botão foram removidos daqui */}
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
