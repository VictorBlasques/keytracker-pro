import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { otherDb } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Card, Typography, Grid, Chip, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, FormControl, InputLabel, Select, MenuItem, Button, TextField } from '@mui/material';
import { VpnKey as KeyIcon, LockOpen as AvailableIcon, Lock as InUseIcon } from '@mui/icons-material';

function Home() {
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

  const getStatusChip = (status) => {
    if (status === 'available') {
      return <Chip icon={<AvailableIcon />} label="Disponível" color="success" size="small" />;
    }
    return <Chip icon={<InUseIcon />} label="Em Uso" color="warning" size="small" />;
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Painel de Chaves
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 4 }} alignItems="center">
        <Grid item xs={12} sm={3}>
          <TextField 
            fullWidth 
            label="Buscar por Nome"
            variant="outlined"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel id="uf-select-label">UF</InputLabel>
            <Select
              labelId="uf-select-label"
              value={selectedUf}
              label="UF"
              onChange={handleUfChange}
            >
              {ufs.map(uf => (
                <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth disabled={!selectedUf}>
            <InputLabel id="municipio-select-label">Município</InputLabel>
            <Select
              labelId="municipio-select-label"
              value={selectedMunicipio}
              label="Município"
              onChange={e => setSelectedMunicipio(e.target.value)}
            >
              {municipios.map(m => (
                <MenuItem key={m.id} value={m.nome}>{m.nome}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3} sx={{ display: 'flex', alignItems: 'center' }}>
           <Button fullWidth variant="outlined" color="secondary" onClick={handleClearFilters} sx={{ height: '56px' }}>Limpar Filtros</Button>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item sx={{ width: '100%'}} xs={12}>
          <Card>
            <List sx={{ width: '100%', padding: 0 }}>
              {filteredKeys.map((key, index) => (
                <React.Fragment key={key.id}>
                  <ListItem
                    secondaryAction={getStatusChip(key.status)}
                    disablePadding
                  >
                    <ListItemButton component={Link} to={`/key/${key.id}`} sx={{ padding: '12px 16px' }}>
                      <ListItemIcon>
                        <KeyIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={key.name} />
                    </ListItemButton>
                  </ListItem>
                  {index < filteredKeys.length - 1 && <Divider component="li" />}
                </React.Fragment>
              ))}
            </List>
          </Card>
        </Grid>
      </Grid>
    </div>
  );
}

export default Home;
