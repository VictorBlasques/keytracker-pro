import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebase'; // <-- CAMINHO CORRIGIDO
import { Container, Card, CardContent, Typography, TextField, Button, Box, Alert } from '@mui/material';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/'); // Redireciona para a página principal após o login
    } catch (err) {
      // Mapeia os erros do Firebase para mensagens amigáveis
      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('Email ou senha inválidos.');
          break;
        case 'auth/invalid-email':
          setError('O formato do email é inválido.');
          break;
        default:
          setError('Ocorreu um erro ao tentar fazer o login.');
          break;
      }
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Card elevation={4}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" sx={{ mb: 4, textAlign: 'center', fontWeight: 'bold' }}>
            KeyTracker Pro
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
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
            />
            <TextField
              label="Senha"
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }}
            />
            <Button 
              variant="contained" 
              color="primary" 
              fullWidth 
              type="submit"
              size="large"
              sx={{ 
                py: 1.5, 
                fontWeight: 'bold'
              }}
            >
              Entrar
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Login;
