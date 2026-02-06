import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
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
import Map from '../components/Map';
import { 
    Container, 
    Grid, 
    Paper, 
    Typography, 
    CircularProgress, 
    Box, 
    useTheme,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider
} from '@mui/material';
import {
    VpnKey as KeyIcon,
    PersonPin as PersonPinIcon,
    LocationCity as LocationCityIcon,
    History as HistoryIcon
} from '@mui/icons-material';

function Dashboard() {
  const theme = useTheme();
  const [keysData, setKeysData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = { available: theme.palette.success.main, in_use: theme.palette.warning.main };

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(otherDb, 'keys'), (querySnapshot) => {
      const keys = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setKeysData(keys);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching keys data: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><CircularProgress /></Container>;
  }

  const availableKeys = keysData.filter(key => !key.isWithUser).length;
  const inUseKeys = keysData.filter(key => key.isWithUser).length;

  const statusData = [
    { name: 'Disponíveis', value: availableKeys },
    { name: 'Em Uso', value: inUseKeys },
  ];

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
  
  const allHistory = keysData.flatMap(key => 
    (key.history || []).map(h => ({ ...h, keyName: key.name }))
  ).sort((a, b) => new Date(b.timestamp.split(', ')[0].split('/').reverse().join('-') + 'T' + b.timestamp.split(', ')[1]) - new Date(a.timestamp.split(', ')[0].split('/').reverse().join('-') + 'T' + a.timestamp.split(', ')[1]));

  const recentHistory = allHistory.slice(0, 10);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 'bold' }}>
        Dashboard de Gestão de Chaves
      </Typography>
      <Grid container spacing={3}>
        {/* KPI Cards */}
        <Grid item xs={12} sm={4}>
            <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', borderRadius: '12px' }}>
                <KeyIcon color="primary" sx={{ fontSize: 40, mr: 2 }}/>
                <Box>
                    <Typography variant="h6" fontWeight="bold">Total de Chaves</Typography>
                    <Typography variant="h4">{keysData.length}</Typography>
                </Box>
            </Paper>
        </Grid>
         <Grid item xs={12} sm={4}>
            <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', borderRadius: '12px' }}>
                <PersonPinIcon color="warning" sx={{ fontSize: 40, mr: 2 }}/>
                <Box>
                    <Typography variant="h6" fontWeight="bold">Chaves em Uso</Typography>
                    <Typography variant="h4">{inUseKeys}</Typography>
                </Box>
            </Paper>
        </Grid>
         <Grid item xs={12} sm={4}>
            <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', borderRadius: '12px' }}>
                <LocationCityIcon color="success" sx={{ fontSize: 40, mr: 2 }}/>
                <Box>
                    <Typography variant="h6" fontWeight="bold">Chaves Disponíveis</Typography>
                    <Typography variant="h4">{availableKeys}</Typography>
                </Box>
            </Paper>
        </Grid>

        {/* Gráficos */}
        <Grid item xs={12} md={5} lg={4}>
            <Paper elevation={3} sx={{ height: 350, p: 2, borderRadius: '12px'}}>
                <Typography variant="h6" fontWeight="bold">Status das Chaves</Typography>
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.name === 'Disponíveis' ? COLORS.available : COLORS.in_use} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            </Paper>
        </Grid>
        <Grid item xs={12} md={7} lg={8}>
             <Paper elevation={3} sx={{ height: 350, p: 2, borderRadius: '12px'}}>
                <Typography variant="h6" fontWeight="bold">Distribuição por Município</Typography>
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={municipioData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill={theme.palette.primary.main} name="Nº de Chaves" />
                </BarChart>
                </ResponsiveContainer>
            </Paper>
        </Grid>

        {/* Mapa */}
        <Grid item xs={12} lg={8}>
            <Paper elevation={3} sx={{ height: 500, borderRadius: '12px', overflow:'hidden', p:2 }}>
                <Typography variant="h6" fontWeight="bold">Localização Atual das Chaves</Typography>
                <Box sx={{ height: '100%', width: '100%', mt: 1}}>
                    <Map keys={keysData} />
                </Box>
            </Paper>
        </Grid>

        {/* Histórico Recente */}
        <Grid item xs={12} lg={4}>
            <Paper elevation={3} sx={{ height: 500, p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" fontWeight="bold">Atividade Recente</Typography>
                <Divider sx={{my:1}} />
                <Box sx={{ height: 'calc(100% - 48px)', overflowY: 'auto' }}>
                    <List>
                        {recentHistory.map((item, index) => (
                            <ListItem key={index} divider>
                                <ListItemIcon><HistoryIcon /></ListItemIcon>
                                <ListItemText 
                                    primary={`${item.action} - ${item.keyName}`} 
                                    secondary={`Por ${item.user} em ${item.timestamp}`}
                                    primaryTypographyProps={{fontWeight: 'bold'}}
                                />
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;
