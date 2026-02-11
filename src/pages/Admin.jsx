import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { otherDb } from '../firebase';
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
    CircularProgress
} from '@mui/material';
import { AddLocation as AddLocationIcon, PersonAdd as PersonAddIcon, MyLocation as MyLocationIcon } from '@mui/icons-material';

function Admin() {
  const { signUp, loadingAuth } = useAuth();

  // State para Adicionar Chave
  const [name, setName] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [buildingAcronym, setBuildingAcronym] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [keyUfs, setKeyUfs] = useState([]);
  const [keyMunicipios, setKeyMunicipios] = useState([]);
  const [keySelectedUf, setKeySelectedUf] = useState('');
  const [keySelectedMunicipio, setKeySelectedMunicipio] = useState('');

  // State para Cadastrar Usuário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userCompany, setUserCompany] = useState('');
  const [userNivel, setUserNivel] = useState('1'); // Nivel padrão
  const [userUf, setUserUf] = useState('');
  const [userSistema, setUserSistema] = useState('KeyTracker'); // Sistema padrão

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')
      .then(response => response.json())
      .then(data => setKeyUfs(data.sort((a, b) => a.sigla.localeCompare(b.sigla))));
  }, []);

  useEffect(() => {
    if (keySelectedUf) {
      fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${keySelectedUf}/municipios`)
        .then(response => response.json())
        .then(data => setKeyMunicipios(data));
    }
  }, [keySelectedUf]);
  
  const handleKeyUfChange = (event) => {
    const newUf = event.target.value;
    setKeySelectedUf(newUf);
    setKeySelectedMunicipio(''); 
    if (!newUf) {
        setKeyMunicipios([]);
    }
  };

  const handleAddKey = async () => {
    if (name && buildingName && buildingAcronym && address && lat && lng && keySelectedUf && keySelectedMunicipio) {
      try {
        await addDoc(collection(otherDb, "keys"), {
          name,
          buildingName,
          buildingAcronym,
          address,
          location: { lat: parseFloat(lat), lng: parseFloat(lng) },
          storageLocation: { lat: parseFloat(lat), lng: parseFloat(lng) },
          status: 'available',
          uf: keySelectedUf,
          municipio: keySelectedMunicipio,
          history: [],
        });
        setName('');
        setBuildingName('');
        setBuildingAcronym('');
        setAddress('');
        setLat('');
        setLng('');
        setKeySelectedUf('');
        setKeySelectedMunicipio('');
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
          <Box component="form" noValidate autoComplete="off">
            <TextField label="Nome da Chave" fullWidth value={name} onChange={e => setName(e.target.value)} sx={{ mb: 3 }} />
            <TextField label="Nome do Prédio" fullWidth value={buildingName} onChange={e => setBuildingName(e.target.value)} sx={{ mb: 3 }} />
            <TextField label="Sigla do Prédio" fullWidth value={buildingAcronym} onChange={e => setBuildingAcronym(e.target.value)} sx={{ mb: 3 }} />
            <TextField label="Endereço" fullWidth value={address} onChange={e => setAddress(e.target.value)} sx={{ mb: 3 }} />
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>UF</InputLabel>
                  <Select value={keySelectedUf} label="UF" onChange={handleKeyUfChange}>
                    {keyUfs.map(uf => <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth disabled={!keySelectedUf}>
                  <InputLabel>Município</InputLabel>
                  <Select value={keySelectedMunicipio} label="Município" onChange={e => setKeySelectedMunicipio(e.target.value)}>
                    {keyMunicipios.map(m => <MenuItem key={m.id} value={m.nome}>{m.nome}</MenuItem>)}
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
