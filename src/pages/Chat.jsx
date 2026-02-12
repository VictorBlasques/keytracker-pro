import React, { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, doc, updateDoc, arrayUnion, addDoc } from 'firebase/firestore';
import { otherDb, storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import haversine from 'haversine-distance';
import {
    Container, 
    Box, 
    Paper, 
    Typography, 
    Button, 
    Stack,
    Divider,
    Grid,
    Alert,
    IconButton,
    Tooltip,
    Fab
} from '@mui/material';
import {
    History as HistoryIcon,
    ArrowBack as ArrowBackIcon,
    PlayCircleOutline as UseIcon,
    CheckCircleOutline as ReturnIcon,
    ExitToApp as WithdrawIcon,
    CameraAlt as CameraAltIcon,
    Add as AddIcon
} from '@mui/icons-material';
import wazeIcon from '../assets/waze.svg';
import googleMapsIcon from '../assets/google-maps.svg';
import ActionModal from '../components/ActionModal';
import AddKeyForm from '../components/AddKeyForm';

const ChatStage = {
  SELECTING_UF: 'SELECTING_UF',
  SELECTING_MUNICIPIO: 'SELECTING_MUNICIPIO',
  SELECTING_KEY: 'SELECTING_KEY',
  KEY_ACTIONS: 'KEY_ACTIONS',
};

function ChatPage() {
  const [allKeys, setAllKeys] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  
  const [stage, setStage] = useState(ChatStage.SELECTING_UF);
  const [selectedUf, setSelectedUf] = useState(null);
  const [selectedMunicipio, setSelectedMunicipio] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [options, setOptions] = useState([]);

  const [userLocation, setUserLocation] = useState(null);
  const [isAtStorageLocation, setIsAtStorageLocation] = useState(false);

  const [isActionModalOpen, setActionModalOpen] = useState(false);
  const [isAddKeyModalOpen, setAddKeyModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);

  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  useEffect(() => {
    const keysCollectionRef = collection(otherDb, 'keys');
    const unsubscribe = onSnapshot(keysCollectionRef, (snapshot) => {
      const keysData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllKeys(keysData);

      if (stage === ChatStage.SELECTING_UF) {
        const uniqueUfs = [...new Set(keysData.map(key => key.uf))].sort();
        setOptions(uniqueUfs.map(uf => ({ label: uf, value: uf, type: 'uf' })));
      }
    });
    
    return () => unsubscribe();
  }, [stage]);

  useEffect(() => {
    if (chatHistory.length === 0) {
        setChatHistory([{ type: 'bot', text: 'Olá! Em qual estado (UF) você deseja buscar a chave?' }]);
    }
  }, [chatHistory.length]);

  useEffect(() => {
    if (!selectedKey || !selectedKey.storageLocation) {
      if (isAtStorageLocation) setIsAtStorageLocation(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const currentLocation = { lat: latitude, lng: longitude };
        setUserLocation(currentLocation);
        const distance = haversine(currentLocation, selectedKey.storageLocation);
        setIsAtStorageLocation(distance <= 500);
      },
      () => { /* Silently ignore GPS failures */ },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [selectedKey, isAtStorageLocation]);


  const handleOptionSelect = (option) => {
    let municipios, keysInMunicipio;
    switch(stage) {
        case ChatStage.SELECTING_UF:
          setSelectedUf(option.value);
          setStage(ChatStage.SELECTING_MUNICIPIO);
          municipios = [...new Set(allKeys.filter(k => k.uf === option.value).map(k => k.municipio))].sort();
          setOptions(municipios.map(m => ({ label: m, value: m, type: 'municipio' })));
          setChatHistory(prev => [...prev, { type: 'user', text: option.label }, { type: 'bot', text: `Certo. Agora, escolha o município em ${option.label}.` }]);
          break;
  
        case ChatStage.SELECTING_MUNICIPIO:
          setSelectedMunicipio(option.value);
          setStage(ChatStage.SELECTING_KEY);
          keysInMunicipio = allKeys.filter(k => k.uf === selectedUf && k.municipio === option.value && k.status !== 'em aprovação');
          setOptions(keysInMunicipio.map(k => ({ label: k.name, value: k, type: 'key' })));
          setChatHistory(prev => [...prev, { type: 'user', text: option.label }, { type: 'bot', text: `Estas são as chaves em ${option.label}. Qual você deseja?` }]);
          break;
  
        case ChatStage.SELECTING_KEY:
          setSelectedKey(option.value);
          setStage(ChatStage.KEY_ACTIONS);
          setOptions([]); 
          setChatHistory(prev => [...prev, { type: 'user', text: option.label }, { type: 'bot', text: `O que você quer saber sobre a chave **${option.label}**?` }]);
          break;
  
        default: break;
      }
  };

  const handleModalSubmit = async (action, photo, problems) => {
    const keyDocRef = doc(otherDb, 'keys', selectedKey.id);
    let photoURL = null;

    if (photo) {
        const photoRef = ref(storage, `key_actions/${selectedKey.id}/${new Date().toISOString()}.jpg`);
        await uploadBytes(photoRef, photo, { contentType: 'image/jpeg' });
        photoURL = await getDownloadURL(photoRef);
    }

    const newHistoryEntry = {
        action: action === 'withdraw' ? 'Retirada' : (action === 'use' ? 'Uso em Campo' : 'Devolução'),
        timestamp: new Date().toLocaleString('pt-BR'),
        location: userLocation,
        user: "Chatbot User", // Or a more specific user from auth context
        photoURL: photoURL,
        report: action === 'return' && problems ? problems : null
    };

    let updateData = { history: arrayUnion(newHistoryEntry) };

    if (action === 'withdraw') {
        updateData = { ...updateData, isWithUser: true, location: userLocation, lastUsedBy: "Chatbot User" };
    } else if (action === 'use') {
        updateData = { ...updateData, location: userLocation };
    } else if (action === 'return') {
        updateData = { ...updateData, isWithUser: false, location: selectedKey.storageLocation, lastUsedBy: null };
    }

    try {
        await updateDoc(keyDocRef, updateData);
        let botText = `Ação de **${newHistoryEntry.action}** para a chave **${selectedKey.name}** foi registrada com sucesso.`;
        if (photoURL) {
            botText += ` Foto enviada.`
        }
        if (newHistoryEntry.report) {
            botText += ` Problemas reportados: ${newHistoryEntry.report}.`;
        }
        setChatHistory(prev => [...prev, {type: 'bot', text: botText}]);
        setSelectedKey(prevKey => ({...prevKey, ...updateData, history: [...(prevKey.history || []), newHistoryEntry]}));
    } catch (error) {
        console.error('Erro ao atualizar a chave: ', error);
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Ocorreu um erro ao tentar realizar a ação.'}]);
    }
    setActionModalOpen(false);
  }

  const handleAddKey = async (newKeyData) => {
    try {
        const { photo, ...keyData } = newKeyData;
        let photoURL = null;

        const newKeyRef = doc(collection(otherDb, 'keys'));

        if (photo) {
            const photoRef = ref(storage, `key_photos/${newKeyRef.id}/photo.jpg`);
            await uploadBytes(photoRef, photo, { contentType: 'image/jpeg' });
            photoURL = await getDownloadURL(photoRef);
            keyData.photoURL = photoURL;
        }

        await addDoc(collection(otherDb, 'keys'), { ...keyData, id: newKeyRef.id });

        setChatHistory(prev => [...prev, {type: 'bot', text: `A chave **${keyData.name}** foi adicionada com sucesso.`}]);
        setAddKeyModalOpen(false);
    } catch (error) {
        console.error('Erro ao adicionar a chave: ', error);
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Ocorreu um erro ao tentar adicionar a chave.'}]);
    }
  };

  const handleKeyAction = async (action) => {
    if (!userLocation && action !== 'return') {
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Por favor, habilite o GPS e aguarde sua localização ser encontrada para realizar esta ação.'}]);
        return;
    }
    setCurrentAction(action);
    setActionModalOpen(true);
  };

  const handleQuery = (query) => {
    let responseText = '', userText = '', buttons = null, coords = null, history;
    switch(query) {
        case 'location':
            userText = 'Onde está a chave?';
            coords = selectedKey.isWithUser ? selectedKey.location : selectedKey.storageLocation;
            responseText = `A chave está ${selectedKey.isWithUser ? 'com o usuário' : 'guardada no seu local de armazenamento'}.`;
            buttons = ['waze', 'maps'];
            break;
        case 'status':
            userText = 'Qual o status?';
            responseText = `A chave está **${selectedKey.isWithUser ? 'em uso' : 'disponível'}**.`;
            break;
        case 'history':
            userText = 'Ver o histórico';
            history = selectedKey.history || [];
            responseText = history.length > 0 ? '<ul style="padding-left: 20px; margin: 0;">' + history.slice().reverse().map(item => `<li><strong>${item.action.toUpperCase()}</strong> em ${item.timestamp}${item.report ? ` (<span style="color: red;">Relato: ${item.report}</span>)`: ''}${item.photoURL ? ` <a href="${item.photoURL}" target="_blank" title="Ver Foto"><svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-i4bv87-MuiSvgIcon-root" focusable="false" aria-hidden="true" viewBox="0 0 24 24" data-testid="CameraAltIcon"><path d="M12 12c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm-2 4h4v-1.08c0-1.13-.53-2.16-1.38-2.79l-.82-.62C11.33 11.53 10.67 11 10 11H8v5zm8-10H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 14H8v-1.08c0-.89.34-1.71.93-2.3l.82-.62c.28-.21.58-.39.89-.53.47-.21.98-.37 1.5-.47.52-.1.95-.23 1.11-.27.16-.04.28-.06.35-.06.28 0 .56.09.82.26l.82.62c.85.63 1.38 1.66 1.38 2.79V16z"></path></svg></a>` : ''}</li>`).join('') + '</ul>' : 'Nenhum histórico de uso encontrado.';
            break;
        default: break;
    }
    setChatHistory(prev => [...prev, {type: 'user', text: userText}, {type: 'bot', text: responseText, buttons, coords}]);
  };

  const handleBack = () => {
    if (stage === ChatStage.KEY_ACTIONS) {
        setStage(ChatStage.SELECTING_KEY);
        setSelectedKey(null);
        const keysInMunicipio = allKeys.filter(k => k.uf === selectedUf && k.municipio === selectedMunicipio);
        setOptions(keysInMunicipio.map(k => ({ label: k.name, value: k, type: 'key' })));
        setChatHistory(prev => [...prev, { type: 'bot', text: `Voltando para a seleção de chaves em ${selectedMunicipio}...` }]);
    } else if (stage === ChatStage.SELECTING_KEY) {
        setStage(ChatStage.SELECTING_MUNICIPIO);
        setSelectedMunicipio(null);
        const municipios = [...new Set(allKeys.filter(k => k.uf === selectedUf).map(k => k.municipio))].sort();
        setOptions(municipios.map(m => ({ label: m, value: m, type: 'municipio' })));
        setChatHistory(prev => [...prev, { type: 'bot', text: `Voltando para a seleção de município em ${selectedUf}...` }]);
    } else if (stage === ChatStage.SELECTING_MUNICIPIO) {
        setStage(ChatStage.SELECTING_UF);
        setSelectedUf(null);
        const uniqueUfs = [...new Set(allKeys.map(key => key.uf))].sort();
        setOptions(uniqueUfs.map(uf => ({ label: uf, value: uf, type: 'uf' })));
        setChatHistory(prev => [...prev, { type: 'bot', text: `Voltando para a seleção de estado...` }]);
    }
  };

  const renderActionButtons = () => {
    if (stage === ChatStage.KEY_ACTIONS && selectedKey) {
        return (
            <Stack spacing={1.5}>
                <Typography variant="subtitle2" sx={{fontWeight: 'bold'}}>AÇÕES DA CHAVE:</Typography>
                {selectedKey.isWithUser ? (
                    <>
                        <Button fullWidth variant="contained" startIcon={<UseIcon />} onClick={() => handleKeyAction('use')}>Registrar Uso</Button>
                        <Button fullWidth variant="contained" color="secondary" startIcon={<ReturnIcon />} onClick={() => handleKeyAction('return')} disabled={!isAtStorageLocation}>Devolver Chave</Button>
                        {!isAtStorageLocation && <Alert severity="warning" size="small">Aproxime-se do local de armazenamento para devolver.</Alert>}
                    </>
                ) : (
                    <>
                        <Button fullWidth variant="contained" startIcon={<WithdrawIcon />} onClick={() => handleKeyAction('withdraw')} disabled={!isAtStorageLocation}>Retirar Chave</Button>
                        {!isAtStorageLocation && <Alert severity="warning" size="small">Aproxime-se do local de armazenamento para retirar.</Alert>}
                    </>
                )}
                <Divider sx={{my: 1}} />
                <Typography variant="subtitle2" sx={{fontWeight: 'bold'}}>CONSULTAS:</Typography>
                <Button fullWidth variant="outlined" onClick={() => handleQuery('location')}>Onde está?</Button>
                <Button fullWidth variant="outlined" onClick={() => handleQuery('status')}>Qual o status?</Button>
                <Button fullWidth variant="outlined" startIcon={<HistoryIcon />} onClick={() => handleQuery('history')}>Ver Histórico</Button>
                <Button fullWidth variant="text" startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ mt: 2 }}>Voltar para seleção</Button>
            </Stack>
        );
    }

    return (
        <Box>
             <Grid container spacing={1}>
                {options.map((opt, i) => (
                    <Grid item key={i} xs={12}>
                        <Button fullWidth variant='outlined' onClick={() => handleOptionSelect(opt)}>{opt.label}</Button>
                    </Grid>
                ))}
            </Grid>
            {stage !== ChatStage.SELECTING_UF && (
                <Button fullWidth variant="text" startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ mt: 2 }}>Voltar</Button>
            )}
        </Box>
    )
  }

  return (
    <Container maxWidth="md" sx={{ mt: {xs: 1, sm: 2}, p: {xs: 1, sm: 2} }}>
      <Typography variant="h5" component="h1" gutterBottom align="center" sx={{fontSize: {xs: '1.5rem', sm: '2rem'}}}>Assistente KeyTracker</Typography>
      <Paper elevation={3} sx={{ p: {xs: 1.5, sm: 3}, borderRadius: '12px' }}>
        <Box sx={{ height: {xs: '60vh', sm: '55vh'}, overflowY: 'auto', mb: 2, p: {xs: 1, sm: 2}, border: '1px solid #eee', borderRadius: '8px' }}>
            <Stack spacing={2}>
                {chatHistory.map((msg, index) => (
                    <Box key={index} sx={{ p: 1.5, borderRadius: '10px', backgroundColor: msg.type === 'user' ? '#e3f2fd' : '#f7f7f7', alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', border: '1px solid #eee' }}>
                        <Typography variant="body2" dangerouslySetInnerHTML={{ __html: msg.text }} />
                        {msg.buttons && (
                            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                                <Button size="small" variant="outlined" startIcon={<img src={wazeIcon} alt="Waze" width="20" />} href={`https://waze.com/ul?ll=${msg.coords.lat},${msg.coords.lng}&navigate=yes`} target="_blank">Waze</Button>
                                <Button size="small" variant="outlined" startIcon={<img src={googleMapsIcon} alt="Google Maps" width="20" />} href={`https://www.google.com/maps/dir/?api=1&destination=${msg.coords.lat},${msg.coords.lng}`} target="_blank">Maps</Button>
                            </Stack>
                        )}
                    </Box>
                ))}
                <div ref={chatEndRef} />
            </Stack>
        </Box>
        <Divider sx={{ mb: 2 }}/>
        {renderActionButtons()}
      </Paper>

      <ActionModal 
        open={isActionModalOpen} 
        handleClose={() => setActionModalOpen(false)} 
        handleSubmit={handleModalSubmit}
        action={currentAction}
        requiresPhoto={true}
      />

      <AddKeyForm 
        open={isAddKeyModalOpen} 
        handleClose={() => setAddKeyModalOpen(false)} 
        handleAddKey={handleAddKey}
      />

      <Fab color="primary" aria-label="add" sx={{ position: 'fixed', bottom: 16, right: 16 }} onClick={() => setAddKeyModalOpen(true)}>
        <AddIcon />
      </Fab>

    </Container>
  );
}

export default ChatPage;
