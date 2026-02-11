import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container, Card, CardContent, Typography, TextField, Button, Box, CircularProgress } from '@mui/material';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, loadingAuth } = useAuth();

  const handleLogin = async () => {
    await signIn(email, password);
    navigate('/'); // Redirect to home page after login attempt
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" sx={{ mb: 4, textAlign: 'center', fontWeight: 'bold' }}>
            KeyTracker Pro
          </Typography>
          
          <Box 
            component="form" 
            onSubmit={(e) => { e.preventDefault(); handleLogin(); }} 
            noValidate 
            autoComplete="off"
          >
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2 }}
              disabled={loadingAuth}
            />
            <TextField
              label="Senha"
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }}
              disabled={loadingAuth}
            />
            <Button 
              variant="contained" 
              color="primary" 
              fullWidth 
              type="submit"
              size="large"
              disabled={loadingAuth}
              sx={{ 
                py: 1.5, 
                fontWeight: 'bold'
              }}
            >
              {loadingAuth ? <CircularProgress size={24} /> : 'Entrar'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Login;
