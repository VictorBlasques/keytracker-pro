import React, { useState } from 'react';
import { Routes, Route, Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import { 
    AppBar, 
    Toolbar, 
    Typography, 
    Button, 
    Box, 
    ThemeProvider, 
    CssBaseline, 
    useMediaQuery, 
    useTheme,
    IconButton,
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import { 
    Add as AddIcon, 
    ExitToApp as ExitToAppIcon,
    Dashboard as DashboardIcon,
    Chat as ChatIcon,
    Menu as MenuIcon,
    Home as HomeIcon
} from '@mui/icons-material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { auth } from './firebase'; // <-- CAMINHO CORRIGIDO
import { signOut } from "firebase/auth";
import theme from './theme';

import Home from './pages/Home';
import KeyDetails from './pages/KeyDetails';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/Chat';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline /> 
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

function MainApp() {
  const { currentUser } = useAuth();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const menuItems = [
    { text: 'Início', icon: <HomeIcon />, path: '/' },
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Chat', icon: <ChatIcon />, path: '/chat' },
    { text: 'Adicionar Chave', icon: <AddIcon />, path: '/admin' },
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center', width: 250 }} role="presentation">
      <Typography variant="h6" sx={{ my: 2 }}>
        KeyTracker Pro
      </Typography>
      <List>
        {menuItems.map((item) => (
          <ListItem button key={item.text} component={RouterLink} to={item.path}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
         <ListItem button key="sair" onClick={handleLogout}>
            <ListItemIcon><ExitToAppIcon /></ListItemIcon>
            <ListItemText primary="Sair" />
          </ListItem>
      </List>
    </Box>
  );

  return (
    <div className="App">
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
             <Button component={RouterLink} to="/" color="inherit" sx={{textTransform: 'none', fontSize: '1.25rem'}}>
                KeyTracker Pro
            </Button>
          </Typography>
          
          {currentUser && (
            <>
              {isMobile ? (
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="start"
                  onClick={handleDrawerToggle}
                >
                  <MenuIcon />
                </IconButton>
              ) : (
                <Box>
                  {menuItems.map(item => (
                     <Button key={item.text} component={RouterLink} to={item.path} color="inherit" startIcon={item.icon}>
                        {item.text}
                    </Button>
                  ))}
                  <Button color="inherit" onClick={handleLogout} startIcon={<ExitToAppIcon />}>
                    Sair
                  </Button>
                </Box>
              )}
            </>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleDrawerToggle}
      >
        {drawer}
      </Drawer>

      <Box sx={{ mt: {xs: 2, sm: 4}, mb: 4, padding: { xs: 1, sm: 2, md: 3} }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/key/:id" element={<ProtectedRoute><KeyDetails /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        </Routes>
      </Box>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" />;
  return children;
}

export default App;
