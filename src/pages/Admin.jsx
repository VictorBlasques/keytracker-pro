import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { otherDb } from '../firebase';
import { collection, addDoc } from "firebase/firestore";
import { TextField, Button, Typography, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Grid, Container } from '@mui/material';
import { AddLocation as AddLocationIcon, MyLocation as MyLocationIcon } from '@mui/icons-material';

function Admin() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [selectedUf, setSelectedUf] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');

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
        navigate('/');
      } catch (error) {
        console.error("Error adding document: ", error);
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

  return (
    <Container maxWidth="md">
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3 }}>Adicionar Nova Chave</Typography>
          <form noValidate autoComplete="off">
            <TextField
              label="Nome da Chave"
              fullWidth
              value={name}
              onChange={e => setName(e.target.value)}
              sx={{ mb: 3 }}
            />

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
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
              <Grid item xs={12} sm={6}>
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
            </Grid>

            <Button
              variant="outlined"
              color="secondary"
              onClick={handleGetCurrentLocation}
              startIcon={<MyLocationIcon />}
              sx={{ mb: 3 }}
            >
              Obter Localização Atual
            </Button>

            <TextField
              label="Latitude"
              fullWidth
              value={lat}
              onChange={e => setLat(e.target.value)}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Longitude"
              fullWidth
              value={lng}
              onChange={e => setLng(e.target.value)}
              sx={{ mb: 3 }}
            />

            <Button variant="contained" color="primary" onClick={handleAddKey} startIcon={<AddLocationIcon />}>
              Adicionar Chave
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Admin;
