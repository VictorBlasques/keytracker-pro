import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container, Fab } from '@mui/material';
import { Home as HomeIcon, VpnKey as KeyIcon, Chat as ChatIcon } from '@mui/icons-material';
import Chatbot from './Chatbot';

function Layout({ children }) {
  const [isChatbotOpen, setChatbotOpen] = useState(false);

  const toggleChatbot = () => {
    setChatbotOpen(!isChatbotOpen);
  };

  return (
    <div className="app-background">
      <AppBar
        position="static"
        sx={{
          backgroundColor: 'rgba(22, 22, 22, 0.8)',
          backdropFilter: 'blur(10px)',
          boxShadow: 'none',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center' }}>
              <KeyIcon sx={{ mr: 1 }} />
              KeyManager
            </Link>
          </Typography>
          <Button color="inherit" component={Link} to="/" startIcon={<HomeIcon />}>
            Home
          </Button>
          <Button color="inherit" component={Link} to="/admin">
            Admin
          </Button>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ pt: 4, pb: 4 }}>
        {children}
      </Container>
      <Chatbot isOpen={isChatbotOpen} onClose={toggleChatbot} />
      <Fab
        color="primary"
        aria-label="chat"
        onClick={toggleChatbot}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
        }}
      >
        <ChatIcon />
      </Fab>
    </div>
  );
}

export default Layout;