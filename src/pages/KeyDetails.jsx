import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { otherDb } from '../firebase';
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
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
  Fab,
} from '@mui/material';
import haversine from 'haversine-distance';
import {
  VpnKey as KeyIcon,
  GpsFixed as LocationIcon,
  History as HistoryIcon,
  PlayCircleOutline as UseIcon,
  CheckCircleOutline as ReturnIcon,
  ExitToApp as WithdrawIcon,
  Chat as ChatIcon,
} from '@mui/icons-material';
import Map from '../components/Map';
import Chatbot from '../components/Chatbot';
import '../styles/Chatbot.css';

function KeyDetails() {
  const { id } = useParams();
  const [key, setKey] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [canWithdraw, setCanWithdraw] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isChatbotOpen, setChatbotOpen] = useState(false);

  const toggleChatbot = () => {
    setChatbotOpen(!isChatbotOpen);
  };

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
    if (key) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const currentLocation = { lat: latitude, lng: longitude };
          setUserLocation(currentLocation);
          if (key.storageLocation) {
            const distance = haversine(currentLocation, key.storageLocation);
            setCanWithdraw(distance <= 50);
          }
        },
        () => alert('Could not get your location.')
      );
    }
  }, [key]);

  const handleAction = async (action) => {
    if (!userLocation) {
      alert('Waiting for GPS location.');
      return;
    }
    const keyDocRef = doc(otherDb, 'keys', id);
    const newHistoryEntry = {
      action,
      timestamp: new Date().toLocaleString(),
      location: userLocation,
    };
    try {
      await updateDoc(keyDocRef, {
        status: action === 'return' ? 'available' : 'in_use',
        location: userLocation,
        history: arrayUnion(newHistoryEntry),
      });
    } catch (error) {
      console.error('Error updating document: ', error);
    }
  };

  if (loading) {
    return (
      <Container
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '80vh',
        }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (!key) {
    return <Typography>Key not found</Typography>;
  }

  return (
    <>
      <Container
        maxWidth={false}
        sx={{ height: 'calc(100vh - 64px)', display: 'flex', p: 0 }}
      >
        <Grid container sx={{ flexGrow: 1 }}>
          <Grid item xs={12} md={7} sx={{ height: '100%' }}>
            {key && <Map keys={[key]} />}
          </Grid>
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              display: 'flex',
              width: '100%',
              flexDirection: 'column',
              backgroundColor: '#f4f6f8',
              gap: 3,
              overflowY: 'auto',
              p: 3,
            }}
          >
            {/* Key Info Card */}
            <Paper
              elevation={2}
              sx={{
                p: 2,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <KeyIcon color="primary" sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h5" fontWeight="bold">{key.name}</Typography>
                <Chip
                  label={key.status.replace('_', ' ').toUpperCase()}
                  color={key.status === 'available' ? 'success' : 'warning'}
                  size="small"
                />
              </Box>
            </Paper>

            {/* Actions Card */}
            <Paper
              elevation={2}
              sx={{ p: 2, borderRadius: '12px' }}
            >
              <Typography variant="h6" gutterBottom fontWeight="bold">Actions</Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                {key.status === 'available' ? (
                  <Button
                    variant="contained"
                    startIcon={<WithdrawIcon />}
                    onClick={() => handleAction('withdraw')}
                    disabled={!canWithdraw}
                    fullWidth
                  >
                    Withdraw Key
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<UseIcon />}
                      onClick={() => handleAction('use')}
                      fullWidth
                    >
                      Register Use
                    </Button>
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={<ReturnIcon />}
                      onClick={() => handleAction('return')}
                      fullWidth
                    >
                      Return Key
                    </Button>
                  </>
                )}
              </Box>
            </Paper>

            {/* History Card */}
            <Paper
              elevation={2}
              sx={{
                p: 2,
                borderRadius: '12px',
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0
              }}
            >
              <Typography variant="h6" gutterBottom fontWeight="bold">History</Typography>
              <Divider sx={{ mb: 1 }}/>
              <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                <List disablePadding>
                  {key.history && key.history.length > 0 ? (
                    key.history
                      .slice()
                      .reverse()
                      .map((item, index) => (
                        <ListItem key={index} divider>
                          <ListItemIcon>
                            <LocationIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={item.action.toUpperCase()}
                            secondary={item.timestamp}
                          />
                        </ListItem>
                      ))
                  ) : (
                    <Typography sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>No history yet.</Typography>
                  )}
                </List>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      
      {/* O objeto key é passado diretamente para a prop aichat_context */}
      {key && <Chatbot isOpen={isChatbotOpen} onClose={toggleChatbot} aichat_context={key} />}
      <Fab
        color="primary"
        aria-label="chat"
        onClick={toggleChatbot}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1000,
        }}
      >
        <ChatIcon />
      </Fab>
    </>
  );
}

export default KeyDetails;
