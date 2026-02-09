import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { otherDb, storage } from '../firebase'; // Assuming you have storage configured in firebase.js
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  Button,
  Typography,
  List,
  ListItem,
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
  Stack,
  Tooltip,
  IconButton
} from '@mui/material';
import haversine from 'haversine-distance';
import {
  VpnKey as KeyIcon,
  LocationOn as LocationIcon,
  History as HistoryIcon,
  PlayCircleOutline as UseIcon,
  CheckCircleOutline as ReturnIcon,
  ExitToApp as WithdrawIcon,
  Fingerprint as FingerprintIcon,
  Description as DescriptionIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Report as ReportIcon,
  CameraAlt as CameraAltIcon // Import camera icon
} from '@mui/icons-material';
import Map from '../components/Map';
import ActionModal from '../components/ActionModal'; // Import the new modal

function KeyDetails() {
  const { id } = useParams();
  const [key, setKey] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isAtStorageLocation, setIsAtStorageLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isActionModalOpen, setActionModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);

  // Mock user - replace with your auth context
  const currentUser = { name: "Admin User" };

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

  const handleAction = (action) => {
    if (!userLocation && action !== 'return') {
      alert('Aguarde a localização do GPS ser estabelecida para registrar uma ação.');
      return;
    }
    setCurrentAction(action);
    setActionModalOpen(true);
  };

  const handleModalSubmit = async (action, photo, problems) => {
    const keyDocRef = doc(otherDb, 'keys', id);
    let photoURL = null;

    if (photo) {
      const photoRef = ref(storage, `key_actions/${id}/${new Date().toISOString()}_${photo.name}`);
      await uploadBytes(photoRef, photo);
      photoURL = await getDownloadURL(photoRef);
    }

    const newHistoryEntry = {
      action: action === 'withdraw' ? 'Retirada' : (action === 'use' ? 'Uso em Campo' : 'Devolução'),
      timestamp: new Date().toLocaleString('pt-BR'),
      location: userLocation,
      user: currentUser.name,
      photoURL: photoURL,
      report: action === 'return' && problems ? problems : null
    };

    let updateData = { history: arrayUnion(newHistoryEntry) };

    if (action === 'withdraw') {
        updateData = { ...updateData, isWithUser: true, location: userLocation, lastUsedBy: currentUser.name };
    } else if (action === 'use') {
        updateData = { ...updateData, location: userLocation };
    } else if (action === 'return') {
        updateData = { ...updateData, isWithUser: false, location: key.storageLocation, lastUsedBy: null };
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
    return <Typography sx={{textAlign: 'center', mt: 4}}>Chave não encontrada.</Typography>;
  }

  return (
    <>
      <Container maxWidth="xl" sx={{p: { xs: 0, sm: 2 } }}>
        <Grid container spacing={{xs: 2, md: 3}} >
          {/* Map Column */}
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ height: {xs: '50vh', md: 'calc(100vh - 120px)'}, width: '100%', borderRadius: {xs: 0, sm: 3}, overflow: 'hidden'}}>
                {key && <Map keys={[key]} />}
            </Paper>
          </Grid>
          
          {/* Details Column */}
          <Grid item xs={12} md={5}>
            <Stack spacing={2}>
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 2, background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', color: 'white' }}>
                <KeyIcon sx={{ fontSize: 48 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">{key.name}</Typography>
                  <Chip
                    label={key.isWithUser ? 'EM USO' : 'DISPONÍVEL'}
                    color={key.isWithUser ? 'warning' : 'success'}
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                  />
                </Box>
              </Paper>

              {/* Key Details */}
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Detalhes da Chave</Typography>
                <Stack spacing={1.5} sx={{ pl: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <FingerprintIcon color="action" />
                    <ListItemText primary="Código" secondary={key.code || 'Não informado'} />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <DescriptionIcon color="action" />
                    <ListItemText primary="Descrição" secondary={key.description || 'Nenhuma'} />
                  </Box>
                </Stack>
              </Paper>

              {/* Usage Status */}
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Status de Uso</Typography>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: 1 }}>
                    {key.isWithUser ? <PersonIcon color="warning" /> : <BusinessIcon color="success" />}
                    <ListItemText
                        primary={key.isWithUser ? "Em posse de" : "Local de Armazenamento"}
                        secondary={key.isWithUser ? (key.lastUsedBy || 'Usuário desconhecido') : (key.storageLocationName || 'Local não especificado')}
                        secondaryTypographyProps={{fontWeight: 'bold', color: 'text.primary', fontSize: '1.1rem'}}
                    />
                </Box>
              </Paper>

              {/* Actions */}
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Ações Rápidas</Typography>
                <Stack spacing={1.5}>
                  {!key.isWithUser ? (
                      <>
                          <Button variant="contained" startIcon={<WithdrawIcon />} onClick={() => handleAction('withdraw')} disabled={!isAtStorageLocation} fullWidth size="large">
                              Retirar Chave
                          </Button>
                          {!isAtStorageLocation && <Alert severity="info" size="small">Aproxime-se do local de armazenamento para retirar a chave.</Alert>}
                      </>
                  ) : (
                    <>
                      <Button variant="contained" startIcon={<UseIcon />} onClick={() => handleAction('use')} fullWidth size="large">
                        Registrar Ponto de Uso
                      </Button>
                      <Button variant="contained" color="secondary" startIcon={<ReturnIcon />} onClick={() => handleAction('return')} disabled={!isAtStorageLocation} fullWidth size="large">
                        Devolver Chave
                      </Button>
                      {!isAtStorageLocation && <Alert severity="info" size="small">Aproxime-se do local de armazenamento para devolver a chave.</Alert>}
                    </>
                  )}
                </Stack>
              </Paper>

              {/* History */}
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px'}}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Histórico de Movimentações</Typography>
                <Divider sx={{ mb: 1 }}/>
                <Box sx={{ maxHeight: '350px', overflowY: 'auto', pr: 1 }}>
                  <List disablePadding>
                    {key.history && key.history.length > 0 ? (
                      key.history.slice().reverse().map((item, index) => (
                          <ListItem key={index} divider sx={{ alignItems: 'flex-start' }}>
                            <ListItemIcon sx={{mt: 1.5}}><HistoryIcon color="primary" /></ListItemIcon>
                            <ListItemText
                              primary={`${item.action} por ${item.user || 'Sistema'}`}
                              secondary={`em ${item.timestamp}`}
                              primaryTypographyProps={{ fontWeight: 'bold' }}
                            />
                             {item.photoURL && (
                              <Tooltip title="Ver Foto" placement="top">
                                <IconButton href={item.photoURL} target="_blank" sx={{ml: 1, mt: 1}}>
                                    <CameraAltIcon />
                                </IconButton>
                              </Tooltip>
                            )}
                            {item.report && (
                               <Tooltip title={`Relato: ${item.report}`} placement="top">
                                  <Chip icon={<ReportIcon/>} label="Problema" color="error" size="small" sx={{ml:1, mt: 1}}/> 
                               </Tooltip>
                            )}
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
      
      <ActionModal 
        open={isActionModalOpen} 
        handleClose={() => setActionModalOpen(false)} 
        handleSubmit={handleModalSubmit}
        action={currentAction}
        requiresPhoto={true} // Now all actions will require a photo
      />
    </>
  );
}

export default KeyDetails;
