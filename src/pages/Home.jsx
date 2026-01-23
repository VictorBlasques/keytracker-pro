import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { otherDb } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  Card, 
  CardContent, 
  CardActions, 
  Typography, 
  Grid, 
  Chip, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Button, 
  TextField, 
  Box, 
  useTheme
} from '@mui/material';
import { 
    VpnKey as KeyIcon, 
    LockOpen as AvailableIcon, 
    Lock as InUseIcon, 
    LocationOn as LocationOnIcon, 
    Update as UpdateIcon 
} from '@mui/icons-material';

function Home() {
  const theme = useTheme();
  const [keys, setKeys] = useState([]);
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [selectedUf, setSelectedUf] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const keysCollectionRef = collection(otherDb, 'keys');
    const unsubscribe = onSnapshot(keysCollectionRef, (snapshot) => {
      const keysArray = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setKeys(keysArray);
    });
    return () => unsubscribe();
  }, []);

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

  const filteredKeys = useMemo(() => {
    let result = keys;
    if (searchTerm) {
      result = result.filter(key => key.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedUf) {
      result = result.filter(key => key.uf === selectedUf);
    }
    if (selectedMunicipio) {
      result = result.filter(key => key.municipio === selectedMunicipio);
    }
    return result;
  }, [searchTerm, selectedUf, selectedMunicipio, keys]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedUf('');
    setSelectedMunicipio('');
    setMunicipios([]);
  };

  const formatLastUpdate = (history) => {
    if (!history || history.length === 0) {
      return 'Nenhuma atividade registrada';
    }
    const lastEvent = history.reduce((latest, current) => {
      return new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest;
    });
    return new Date(lastEvent.timestamp).toLocaleString('pt-BR');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 'bold' }}>
        Painel de Chaves
      </Typography>
      
      {/* --- Filtros --- */}
      <Grid container spacing={2} sx={{ mb: 4 }} alignItems="center">
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Buscar por Nome" variant="outlined" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>UF</InputLabel>
            <Select value={selectedUf} label="UF" onChange={handleUfChange}>
              {ufs.map(uf => <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth disabled={!selectedUf}>
            <InputLabel>Município</InputLabel>
            <Select value={selectedMunicipio} label="Município" onChange={e => setSelectedMunicipio(e.target.value)}>
              {municipios.map(m => <MenuItem key={m.id} value={m.nome}>{m.nome}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
           <Button fullWidth variant="outlined" color="secondary" onClick={handleClearFilters} sx={{ height: '56px' }}>Limpar Filtros</Button>
        </Grid>
      </Grid>

      {/* --- Grade de Chaves --- */}
      <Grid container spacing={3}>
        {filteredKeys.map((key) => (
          <Grid item key={key.id} xs={12} sm={6} md={4}>
            <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                    {key.name}
                  </Typography>
                  <Chip 
                    icon={key.status === 'available' ? <AvailableIcon /> : <InUseIcon />}
                    label={key.status === 'available' ? 'Disponível' : 'Em Uso'}
                    sx={{ 
                      backgroundColor: key.status === 'available' ? theme.palette.secondary.main : theme.palette.primary.main, 
                      color: 'white' 
                    }}
                    size="small"
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 1 }}>
                  <LocationOnIcon sx={{ mr: 1, fontSize: '1rem' }} />
                  <Typography variant="body2">{key.municipio}, {key.uf}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                  <UpdateIcon sx={{ mr: 1, fontSize: '1rem' }} />
                  <Typography variant="body2">Última atualização: {formatLastUpdate(key.history)}</Typography>
                </Box>
              </CardContent>
              <CardActions sx={{ justifyContent: 'flex-end' }}>
                <Button component={Link} to={`/key/${key.id}`} size="small" startIcon={<KeyIcon />}>
                  Ver Detalhes
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Home;
