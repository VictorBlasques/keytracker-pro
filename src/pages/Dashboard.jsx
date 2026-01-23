import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { otherDb } from '../firebase';
import { 
    PieChart, 
    Pie, 
    Cell, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Legend, 
    ResponsiveContainer 
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
    Container, 
    Grid, 
    Card, 
    CardContent, 
    Typography, 
    CircularProgress, 
    Box, 
    useTheme
} from '@mui/material';

function Dashboard() {
  const theme = useTheme(); // Acessa o tema
  const [keysData, setKeysData] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Cores e Ícones --- 
  const COLORS = { available: theme.palette.secondary.main, in_use: theme.palette.primary.main };

  const createCustomIcon = (color) => {
    const markerHtml = `
      <svg viewBox="0 0 24 24" width="24" height="24" style="fill: ${color};">
        <circle cx="12" cy="12" r="10" />
      </svg>`;

    return new L.DivIcon({
      html: markerHtml,
      className: 'custom-leaflet-icon',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12]
    });
  };

  const availableIcon = createCustomIcon(COLORS.available);
  const inUseIcon = createCustomIcon(COLORS.in_use);

  useEffect(() => {
    const fetchKeys = async () => {
      try {
        const querySnapshot = await getDocs(collection(otherDb, 'keys'));
        const keys = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setKeysData(keys);
      } catch (error) {
        console.error("Error fetching keys data: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchKeys();
  }, []);

  if (loading) {
    return <Container sx={{ textAlign: 'center', mt: 5 }}><CircularProgress /></Container>;
  }

  const statusData = keysData.reduce((acc, key) => {
    const status = key.status === 'available' ? 'Disponível' : 'Em Uso';
    const existing = acc.find(item => item.name === status);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: status, value: 1 });
    }
    return acc;
  }, []);

  const municipioData = keysData.reduce((acc, key) => {
    const municipio = key.municipio || 'Não definido';
    const existing = acc.find(item => item.name === municipio);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: municipio, value: 1 });
    }
    return acc;
  }, []);

  const mapCenter = [-14.235, -51.9253];

  return (
    <Container sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 'bold' }}>
        Dashboard Operacional
      </Typography>
      <Grid container spacing={3} sx={{display: 'flex', flexDirection: 'column'}}>
        {/* Linha dos Gráficos */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            {/* Gráfico de Status */}
            <Grid item xs={12} md={4} sx={{width: '45%'}}>
              <Card sx={{ height: '100%'}}>
                <CardContent>
                  <Typography variant="h6">Status das Chaves</Typography>
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} fill="#8884d8" label>
                        {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.name === 'Disponível' ? COLORS.available : COLORS.in_use} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            {/* Gráfico de Município */}
            <Grid item xs={12} md={8} sx={{width: '45%'}}>
              <Card sx={{ height: '100%'}}>
                <CardContent>
                  <Typography variant="h6">Distribuição por Município</Typography>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={municipioData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill={theme.palette.secondary.main} name="Nº de Chaves" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Linha do Mapa */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6">Mapa de Visão Geral</Typography>
              <Box sx={{ height: '600px', width: '100%', mt: 2 }}>
                <MapContainer center={mapCenter} zoom={4} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  {keysData.map(key => (
                    <Marker 
                      key={key.id} 
                      position={[key.location.lat, key.location.lng]} 
                      icon={key.status === 'available' ? availableIcon : inUseIcon}
                    >
                      <Popup>{key.name}</Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;
