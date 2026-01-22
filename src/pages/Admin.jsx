import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, otherDb } from '../firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";
import { 
    TextField, 
    Button, 
    Typography, 
    Card, 
    CardContent, 
    FormControl, 
    InputLabel, 
    Select, 
    MenuItem, 
    Grid, 
    Container, 
    Box, 
    Alert 
} from '@mui/material';
import { AddLocation as AddLocationIcon, PersonAdd as PersonAddIcon, MyLocation as MyLocationIcon } from '@mui/icons-material';

function Admin() {
  const navigate = useNavigate();
  // State para Adicionar Chave
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [selectedUf, setSelectedUf] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');

  // State para Cadastrar Usuário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userError, setUserError] = useState('');
  const [userSuccess, setUserSuccess] = useState('');

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')
      .then(response => response.json())
      .then(data => setUfs(data.sort((a, b) => a.sigla.localeCompare(b.sigla))));
  }, []);

  useEffect(() => {
    if (selectedUf) {
      fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedUf}/municipios`)
        .then(response => response.json())
        .then(data => setMunicipios(data));
    }
  }, [selectedUf]);
  
  const handleUfChange = (event) => {
    const newUf = event.target.value;
    setSelectedUf(newUf);
    setSelectedMunicipio(''); 
    if (!newUf) {
        setMunicipios([]);
    }
  };

  const handleAddKey = async () => {
    if (name && lat && lng && selectedUf && selectedMunicipio) {
      try {
        await addDoc(collection(otherDb, "keys"), {
          name,
          location: { lat: parseFloat(lat), lng: parseFloat(lng) },
          storageLocation: { lat: parseFloat(lat), lng: parseFloat(lng) },
          status: 'available',
          uf: selectedUf,
          municipio: selectedMunicipio,
          history: [],
        });
        // Limpa os campos após adicionar para evitar re-submissão acidental
        setName('');
        setLat('');
        setLng('');
        setSelectedUf('');
        setSelectedMunicipio('');
        alert('Chave adicionada com sucesso!');
      } catch (error) {
        console.error("Error adding document: ", error);
        alert('Falha ao adicionar a chave.');
      }
    }
  };

  const handleGetCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords;
      setLat(latitude.toString());
      setLng(longitude.toString());
    });
  };

  const handleCreateUser = async () => {
    setUserError('');
    setUserSuccess('');
    if (!email || !password) {
      setUserError("Email e senha são obrigatórios.");
      return;
    }
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setUserSuccess(`Usuário ${email} criado com sucesso!`);
      setEmail(''); // Limpa o campo de email
      setPassword(''); // Limpa o campo de senha
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setUserError("Este endereço de email já está em uso.");
      } else if (err.code === 'auth/invalid-email') {
        setUserError("O formato do email é inválido.");
      } else if (err.code === 'auth/weak-password') {
        setUserError("A senha é muito fraca. Deve ter pelo menos 6 caracteres.");
      } else {
        setUserError("Ocorreu um erro ao criar o usuário.");
      }
      console.error("Erro ao criar usuário: ", err);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      {/* --- Adicionar Nova Chave --- */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3 }}>Adicionar Nova Chave</Typography>
          <Box component="form" noValidate autoComplete="off">
            <TextField label="Nome da Chave" fullWidth value={name} onChange={e => setName(e.target.value)} sx={{ mb: 3 }} />
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>UF</InputLabel>
                  <Select value={selectedUf} label="UF" onChange={handleUfChange}>
                    {ufs.map(uf => <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth disabled={!selectedUf}>
                  <InputLabel>Município</InputLabel>
                  <Select value={selectedMunicipio} label="Município" onChange={e => setSelectedMunicipio(e.target.value)}>
                    {municipios.map(m => <MenuItem key={m.id} value={m.nome}>{m.nome}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Button variant="outlined" color="secondary" onClick={handleGetCurrentLocation} startIcon={<MyLocationIcon />} sx={{ mb: 3 }}>
              Obter Localização Atual
            </Button>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                    <TextField label="Latitude" fullWidth value={lat} onChange={e => setLat(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField label="Longitude" fullWidth value={lng} onChange={e => setLng(e.target.value)} />
                </Grid>
            </Grid>
            <Button variant="contained" color="primary" onClick={handleAddKey} startIcon={<AddLocationIcon />}>
              Adicionar Chave
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* --- Cadastrar Novo Usuário --- */}
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3 }}>Cadastrar Novo Usuário</Typography>
          {userError && <Alert severity="error" sx={{ mb: 2 }}>{userError}</Alert>}
          {userSuccess && <Alert severity="success" sx={{ mb: 2 }}>{userSuccess}</Alert>}
          <Box component="form" noValidate autoComplete="off">
            <TextField label="Email do Novo Usuário" type="email" fullWidth value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }} />
            <TextField label="Senha Provisória" type="password" fullWidth value={password} onChange={(e) => setPassword(e.target.value)} sx={{ mb: 3 }} />
            <Button variant="contained" color="secondary" onClick={handleCreateUser} startIcon={<PersonAddIcon />}>
              Criar Usuário
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Admin;
