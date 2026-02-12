import React, { useState, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { 
    AppBar, 
    Toolbar, 
    Typography, 
    Button, 
    Box, 
    useMediaQuery, 
    useTheme,
    IconButton,
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Container,
    Divider
} from '@mui/material';
import {
    Menu as MenuIcon,
    Home as HomeIcon,
    Dashboard as DashboardIcon,
    Chat as ChatIcon,
    Add as AddIcon,
    ExitToApp as ExitToAppIcon,
    VpnKey as VpnKeyIcon,
    People as PeopleIcon,
    CheckCircleOutline as CheckCircleOutlineIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

function Layout({ children }) {
  const { currentUser, userData, signOut } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const menuItems = useMemo(() => {
    const userLevel = userData ? String(userData.nivel) : null;
    
    const allItems = [
      { text: 'Início', icon: <HomeIcon />, path: '/', allowed: ['2', '3'] },
      { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', allowed: ['2', '3'] },
      { text: 'Chat', icon: <ChatIcon />, path: '/chat', allowed: ['1', '2', '3'] },
      { text: 'Aprovações', icon: <CheckCircleOutlineIcon />, path: '/approval', allowed: ['2', '3'] },
      { text: 'Painel ADM', icon: <AddIcon />, path: '/admin', allowed: ['3'] },
      { text: 'Gerenciar Usuários', icon: <PeopleIcon />, path: '/users', allowed: ['3'] }
    ];

    if (!userLevel) return [];

    return allItems.filter(item => item.allowed.includes(userLevel));
  }, [userData]);

  const drawer = (
    <Box
      sx={{ width: 250 }}
      role="presentation"
      onClick={handleDrawerToggle}
      onKeyDown={handleDrawerToggle}
    >
      <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Menu
          </Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem button key={item.text} component={RouterLink} to={item.path}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
      <Divider />
       <List>
            <ListItem button onClick={handleLogout}>
                <ListItemIcon><ExitToAppIcon /></ListItemIcon>
                <ListItemText primary="Sair" />
            </ListItem>
        </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Toolbar>
            <VpnKeyIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
             <RouterLink to="/" style={{ textDecoration: 'none', color: 'inherit'}}>
                KeyTracker Pro
            </RouterLink>
          </Typography>
          
          {currentUser && (
            <>
              {isMobile ? (
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="end"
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

      <Container component="main" maxWidth="xl" sx={{ flexGrow: 1, py: { xs: 2, sm: 4 } }}>
          {children}
      </Container>
    </Box>
  );
}

export default Layout;
