import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { otherDb, storage } from '../firebase';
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
  IconButton,
  useTheme
} from '@mui/material';
import haversine from 'haversine-distance';
import {
  VpnKey as KeyIcon,
  History as HistoryIcon,
  PlayCircleOutline as UseIcon,
  CheckCircleOutline as ReturnIcon,
  ExitToApp as WithdrawIcon,
  Fingerprint as FingerprintIcon,
  Description as DescriptionIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Report as ReportIcon,
  CameraAlt as CameraAltIcon,
  Map as MapIcon,
  Place as PlaceIcon,
  HourglassEmpty as PendingIcon,
  LockOpen as AvailableIcon, 
  Lock as InUseIcon
} from '@mui/icons-material';
import Map from '../components/Map';
import ActionModal from '../components/ActionModal';

function KeyDetails() {
  const { id } = useParams();
  const [key, setKey] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isAtStorageLocation, setIsAtStorageLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isActionModalOpen, setActionModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const theme = useTheme();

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
          setIsAtStorageLocation(distance <= 500);
        },
        () => {},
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
  
  const DetailItem = ({ icon, primary, secondary }) => (
    <Grid item xs={12} sm={6}>
        <Stack direction="row" spacing={1.5} alignItems="center">
            {icon}
            <Box>
                <Typography variant="body2" color="text.secondary">{primary}</Typography>
                <Typography variant="body1" fontWeight="bold">{secondary}</Typography>
            </Box>
        </Stack>
    </Grid>
  );

  const getStatusChip = (status) => {
    let chipProps = {};
    switch (status) {
      case 'available':
        chipProps = {
          icon: <AvailableIcon />,
          label: 'Disponível',
          sx: { backgroundColor: theme.palette.success.light, color: theme.palette.success.contrastText, fontWeight: 'bold' }
        };
        break;
      case 'in use':
        chipProps = {
          icon: <InUseIcon />,
          label: 'Em Uso',
          sx: { backgroundColor: theme.palette.warning.light, color: theme.palette.warning.contrastText, fontWeight: 'bold' }
        };
        break;
      case 'em aprovação':
        chipProps = {
          icon: <PendingIcon />,
          label: 'Em Aprovação',
          sx: { backgroundColor: theme.palette.info.light, color: theme.palette.info.contrastText, fontWeight: 'bold' }
        };
        break;
      default:
        chipProps = { label: 'Indefinido' };
    }
    return <Chip {...chipProps} size="small" />;
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!key) {
    return <Typography sx={{ textAlign: 'center', mt: 4 }}>Chave não encontrada.</Typography>;
  }

  return (
    <>
      <Container maxWidth="xl" sx={{ p: { xs: 0, sm: 2 } }}>
        <Grid container spacing={{ xs: 2, md: 3 }} >
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ height: { xs: '50vh', md: 'calc(100vh - 120px)' }, width: '100%', borderRadius: { xs: 0, sm: 3 }, overflow: 'hidden' }}>
              {key && <Map keys={[key]} />}
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Stack spacing={2}>
              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <KeyIcon color="primary" sx={{ fontSize: 48 }} />
                    <Box>
                        <Typography variant="h4" fontWeight="bold">{key.name}</Typography>
                        {getStatusChip(key.status)}
                    </Box>
                </Stack>
              </Paper>

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Detalhes da Chave</Typography>
                <Grid container spacing={2} sx={{p: 1}}>
                    <DetailItem icon={<FingerprintIcon color="action"/>} primary="Sigla Móvel" secondary={key.siglaMovel || 'Não informado'} />
                    <DetailItem icon={<FingerprintIcon color="action"/>} primary="Sigla Fixa" secondary={key.siglaFixa || 'Não informado'} />
                    <DetailItem icon={<MapIcon color="action"/>} primary="Município/UF" secondary={`${key.municipio}, ${key.uf}`} />
                    <DetailItem icon={<PlaceIcon color="action"/>} primary="Endereço" secondary={key.address || 'Nenhum'} />
                </Grid>
              </Paper>

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Status de Uso</Typography>
                <Stack direction="row" spacing={2} alignItems="center" sx={{pl: 1}}>
                    {key.status === 'in use' ? <PersonIcon color="warning" /> : <BusinessIcon color="success" />}
                    <Box>
                        <Typography variant="body1" color="text.secondary">{key.status === 'in use' ? "Em posse de" : "Local de Armazenamento"}</Typography>
                        <Typography variant="h6" fontWeight="bold">{key.status === 'in use' ? (key.lastUsedBy || 'Usuário desconhecido') : (key.address || 'Local não especificado')}</Typography>
                    </Box>
                 </Stack>
              </Paper>

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Ações Rápidas</Typography>
                <Stack spacing={1.5}>
                  {key.status !== 'in use' ? (
                    <>
                      <Button variant="contained" startIcon={<WithdrawIcon />} onClick={() => handleAction('withdraw')} disabled={!isAtStorageLocation || key.status === 'em aprovação'} fullWidth size="large">
                        Retirar Chave
                      </Button>
                      {!isAtStorageLocation && <Alert severity="info" size="small">Aproxime-se do local de armazenamento para retirar a chave.</Alert>}
                       {key.status === 'em aprovação' && <Alert severity="warning" size="small">Esta chave aguarda aprovação e não pode ser retirada.</Alert>}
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

              <Paper elevation={2} sx={{ p: 2, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Histórico de Movimentações</Typography>
                <Divider sx={{ mb: 1 }} />
                <Box sx={{ maxHeight: '350px', overflowY: 'auto', pr: 1 }}>
                  <List disablePadding>
                    {key.history && key.history.length > 0 ? (
                      key.history.slice().reverse().map((item, index) => (
                        <ListItem key={index} divider sx={{ alignItems: 'flex-start' }}>
                          <ListItemIcon sx={{ mt: 1.5 }}><HistoryIcon color="primary" /></ListItemIcon>
                          <ListItemText
                            primary={`${item.action} por ${item.user || 'Sistema'}`}
                            secondary={`em ${item.timestamp}`}
                            primaryTypographyProps={{ fontWeight: 'bold' }}
                          />
                          {item.photoURL && (
                            <Tooltip title="Ver Foto" placement="top">
                              <IconButton href={item.photoURL} target="_blank" sx={{ ml: 1, mt: 1 }}>
                                <CameraAltIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {item.report && (
                            <Tooltip title={`Relato: ${item.report}`} placement="top">
                              <Chip icon={<ReportIcon />} label="Problema" color="error" size="small" sx={{ ml: 1, mt: 1 }} />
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
        requiresPhoto={true}
      />
    </>
  );
}

export default KeyDetails;
