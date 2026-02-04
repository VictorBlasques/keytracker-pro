import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { otherDb } from '../firebase'; // <-- CAMINHO CORRIGIDO
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import {
  Button,
  Typography,
  List,
  ListItemIcon,
  ListItemText,
  Divider,
  Grid,
  Container,
  CircularProgress,
  Box,
  Paper,
  Chip,
  Alert,
  Stack // <-- IMPORT ADICIONADO
} from '@mui/material';
import haversine from 'haversine-distance';
import {
  VpnKey as KeyIcon,
  LocationOn as LocationIcon,
  History as HistoryIcon,
  PlayCircleOutline as UseIcon,
  CheckCircleOutline as ReturnIcon,
  ExitToApp as WithdrawIcon,
} from '@mui/icons-material';
import Map from '../components/Map';
import ReportProblemModal from '../components/ReportProblemModal';

function KeyDetails() {
  const { id } = useParams();
  const [key, setKey] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isAtStorageLocation, setIsAtStorageLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isReportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    const keyDocRef = doc(otherDb, 'keys', id);
    const unsubscribe = onSnapshot(keyDocRef, (doc) => {
      if (doc.exists()) {
        setKey({ id: doc.id, ...doc.data() });
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [id]);

  useEffect(() => {
    if (key && key.storageLocation) {
        const watchId = navigator.geolocation.watchPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              const currentLocation = { lat: latitude, lng: longitude };
              setUserLocation(currentLocation);
              const distance = haversine(currentLocation, key.storageLocation);
              setIsAtStorageLocation(distance <= 50); 
            },
            () => { /* Ignore GPS errors */ },
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
          );
      
          return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [key]);

  const handleReturnSubmit = async (problems) => {
    const keyDocRef = doc(otherDb, 'keys', id);
    const newHistoryEntry = {
        action: 'return',
        timestamp: new Date().toLocaleString(),
        location: key.storageLocation,
        report: problems.length > 0 ? problems.join(', ') : 'Nenhuma ocorrência'
    };
    try {
        await updateDoc(keyDocRef, {
            isWithUser: false,
            location: key.storageLocation, 
            history: arrayUnion(newHistoryEntry)
        });
    } catch (error) {
        console.error('Error returning key: ', error);
    }
    setReportModalOpen(false);
  };

  const handleAction = async (action) => {
    if (!userLocation) {
      alert('Aguarde a localização do GPS.');
      return;
    }

    if (action === 'return') {
        setReportModalOpen(true);
        return;
    }

    const keyDocRef = doc(otherDb, 'keys', id);
    let updateData = {};
    const newHistoryEntry = {
      action,
      timestamp: new Date().toLocaleString(),
      location: userLocation,
    };

    if (action === 'withdraw') {
        updateData = { isWithUser: true, location: userLocation, history: arrayUnion(newHistoryEntry) };
    } else if (action === 'use') {
        updateData = { location: userLocation, history: arrayUnion(newHistoryEntry) };
    }

    try {
      await updateDoc(keyDocRef, updateData);
    } catch (error) {
      console.error('Error updating document: ', error);
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!key) {
    return <Typography>Chave não encontrada</Typography>;
  }

  return (
    <>
      <Container maxWidth="xl" sx={{p: { xs: 0, sm: 2 } }}>
        <Grid container spacing={{xs: 2, md: 3}}>
          {/* Coluna do Mapa */}
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ height: {xs: '40vh', md: 'calc(100vh - 120px)'}, width: '100%', borderRadius: {xs: 0, sm: 3}, overflow: 'hidden'}}>
                {key && <Map keys={[key]} />}
            </Paper>
          </Grid>
          
          {/* Coluna de Detalhes */}
          <Grid item xs={12} md={5}>
            <Stack spacing={2.5}>
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 2 }}>
                <KeyIcon color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h5" fontWeight="bold">{key.name}</Typography>
                  <Chip
                    label={key.isWithUser ? 'EM USO' : 'DISPONÍVEL'}
                    color={key.isWithUser ? 'warning' : 'success'}
                    size="small"
                  />
                </Box>
              </Paper>

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Ações</Typography>
                <Stack spacing={1.5}>
                  {!key.isWithUser ? (
                      <>
                          <Button variant="contained" startIcon={<WithdrawIcon />} onClick={() => handleAction('withdraw')} disabled={!isAtStorageLocation} fullWidth>
                              Retirar Chave
                          </Button>
                          {!isAtStorageLocation && <Alert severity="warning" size="small">Aproxime-se do local de armazenamento para retirar.</Alert>}
                      </>
                  ) : (
                    <>
                      <Button variant="contained" startIcon={<UseIcon />} onClick={() => handleAction('use')} fullWidth>
                        Registrar Uso
                      </Button>
                      <Button variant="contained" color="secondary" startIcon={<ReturnIcon />} onClick={() => handleAction('return')} disabled={!isAtStorageLocation} fullWidth>
                        Devolver Chave
                      </Button>
                      {!isAtStorageLocation && <Alert severity="warning" size="small">Aproxime-se do local de armazenamento para devolver.</Alert>}
                    </>
                  )}
                </Stack>
              </Paper>

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px'}}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Histórico</Typography>
                <Divider sx={{ mb: 1 }}/>
                <Box sx={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <List disablePadding>
                    {key.history && key.history.length > 0 ? (
                      key.history.slice().reverse().map((item, index) => (
                          <ListItem key={index} divider>
                            <ListItemIcon><LocationIcon color="primary" /></ListItemIcon>
                            <ListItemText
                              primary={item.action.toUpperCase()}
                              secondary={item.timestamp}
                              primaryTypographyProps={{ fontWeight: 'bold' }}
                            />
                             {item.report && <Chip label={`Relato: ${item.report}`} color="error" size="small" />} 
                          </ListItem>
                        ))
                    ) : (
                      <Typography sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>Nenhum histórico encontrado.</Typography>
                    )}
                  </List>
                </Box>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>
      
      <ReportProblemModal 
        open={isReportModalOpen} 
        handleClose={() => setReportModalOpen(false)} 
        handleSubmit={handleReturnSubmit}
      />
    </>
  );
}

export default KeyDetails;
