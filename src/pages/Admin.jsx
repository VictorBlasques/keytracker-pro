
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { otherDb } from '../firebase';
import { collection, addDoc } from "firebase/firestore"; 
import AddKeyForm from '../components/AddKeyForm';
import {
    Button, 
    Typography, 
    Card, 
    CardContent, 
    FormControl, 
    InputLabel, 
    Select, 
    MenuItem, 
    Container, 
    Box,
    CircularProgress,
    TextField
} from '@mui/material';
import { PersonAdd as PersonAddIcon } from '@mui/icons-material';

function Admin() {
  const { signUp, loadingAuth } = useAuth();
  const [keyUfs, setKeyUfs] = useState([]);

  // State para Cadastrar Usuário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userCompany, setUserCompany] = useState('');
  const [userNivel, setUserNivel] = useState('1'); // Nivel padrão
  const [userUf, setUserUf] = useState('');
  const [userSistema, setUserSistema] = useState('KeyTracker'); // Sistema padrão
  const [isAddKeyModalOpen, setAddKeyModalOpen] = useState(false);

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')
      .then(response => response.json())
      .then(data => setKeyUfs(data.sort((a, b) => a.sigla.localeCompare(b.sigla))));
  }, []);

  const handleAddKey = async (newKey) => {
    if (newKey.name && newKey.siglaMovel && newKey.siglaFixa && newKey.address && newKey.uf && newKey.municipio) {
      try {
        await addDoc(collection(otherDb, "keys"), {
          ...newKey,
          history: [],
          status: 'available'
        });
        setAddKeyModalOpen(false);
        alert('Chave adicionada com sucesso!');
      } catch (error) {
        console.error("Error adding document: ", error);
        alert('Falha ao adicionar a chave.');
      }
    } else {
        alert("Por favor, preencha todos os campos.");
    }
  };

  const handleCreateUser = async () => {
    // A validação de campos agora pode ser mais simples, 
    // pois a lógica complexa está no AuthContext
    if (!email || !password || !userName || !userCompany || !userUf) {
      // O toast de erro já será exibido pelo AuthContext se algo der errado
      return;
    }
    
    await signUp(email, password, userName, userCompany, userNivel, userUf, userSistema);

    // Limpar campos após a tentativa de cadastro
    setEmail('');
    setPassword('');
    setUserName('');
    setUserCompany('');
    setUserNivel('1');
    setUserUf('');
    setUserSistema('KeyTracker');
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Card sx={{ mb: 4 }}>
          <CardContent>
              <Typography variant="h5" sx={{ mb: 3 }}>Adicionar Nova Chave</Typography>
              <Button variant="contained" onClick={() => setAddKeyModalOpen(true)}>Adicionar Chave</Button>
              <AddKeyForm 
                  open={isAddKeyModalOpen} 
                  handleClose={() => setAddKeyModalOpen(false)} 
                  handleAddKey={handleAddKey} 
              />
          </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3 }}>Cadastrar Novo Usuário</Typography>
          <Box component="form" noValidate autoComplete="off">
            <TextField label="Nome Completo" fullWidth value={userName} onChange={(e) => setUserName(e.target.value)} sx={{ mb: 2 }} />
            <TextField label="Empresa" fullWidth value={userCompany} onChange={(e) => setUserCompany(e.target.value)} sx={{ mb: 2 }} />
             <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>UF</InputLabel>
                <Select value={userUf} label="UF" onChange={(e) => setUserUf(e.target.value)}>
                    {keyUfs.map(uf => <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>)}
                </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Nível</InputLabel>
                <Select value={userNivel} label="Nível" onChange={(e) => setUserNivel(e.target.value)}>
                    <MenuItem value="1">Usuário</MenuItem>
                    <MenuItem value="2">Técnico</MenuItem>
                    <MenuItem value="3">Admin</MenuItem>
                </Select>
            </FormControl>
            <TextField label="Sistema" fullWidth value={userSistema} onChange={(e) => setUserSistema(e.target.value)} sx={{ mb: 2 }} />
            <TextField label="Email do Novo Usuário" type="email" fullWidth value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }} />
            <TextField label="Senha Provisória" type="password" fullWidth value={password} onChange={(e) => setPassword(e.target.value)} sx={{ mb: 3 }} />
            <Button 
              variant="contained" 
              color="secondary" 
              onClick={handleCreateUser} 
              startIcon={loadingAuth ? <CircularProgress size={20} color="inherit" /> : <PersonAddIcon />}
              disabled={loadingAuth}
            >
              {loadingAuth ? 'Criando...' : 'Criar Usuário'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Admin;
