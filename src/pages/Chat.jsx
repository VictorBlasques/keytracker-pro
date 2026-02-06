import React, { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { otherDb } from '../firebase';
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
    Alert
} from '@mui/material';
import {
    History as HistoryIcon,
    ArrowBack as ArrowBackIcon,
    PlayCircleOutline as UseIcon,
    CheckCircleOutline as ReturnIcon,
    ExitToApp as WithdrawIcon
} from '@mui/icons-material';
import wazeIcon from '../assets/waze.svg';
import googleMapsIcon from '../assets/google-maps.svg';
import ReportProblemModal from '../components/ReportProblemModal'; 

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

  const [isReportModalOpen, setReportModalOpen] = useState(false);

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
        setIsAtStorageLocation(distance <= 50);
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
          keysInMunicipio = allKeys.filter(k => k.uf === selectedUf && k.municipio === option.value);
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

  const handleReturnSubmit = async (problems) => {
    const keyDocRef = doc(otherDb, 'keys', selectedKey.id);
    const newHistoryEntry = { 
        action: 'return', 
        timestamp: new Date().toLocaleString(), 
        location: selectedKey.storageLocation, 
        report: problems.length > 0 ? problems.join(', ') : 'Nenhuma ocorrência'
    };
    const updateData = { 
        isWithUser: false, 
        location: selectedKey.storageLocation, 
        history: arrayUnion(newHistoryEntry) 
    };

    try {
        await updateDoc(keyDocRef, updateData);
        let botText = `Chave **${selectedKey.name}** devolvida com sucesso!`;
        if (problems.length > 0) {
            botText += ` Problemas reportados: ${problems.join(', ')}.`;
        }
        setChatHistory(prev => [...prev, {type: 'user', text: 'Devolver a chave'}, {type: 'bot', text: botText}]);
        setSelectedKey(prevKey => ({...prevKey, ...updateData, history: [...(prevKey.history || []), newHistoryEntry]}));
    } catch (error) {
        console.error('Erro ao devolver a chave: ', error);
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Ocorreu um erro ao tentar devolver a chave.'}]);
    }
    setReportModalOpen(false);
  }

  const handleKeyAction = async (action) => {
    if (!userLocation && (action === 'withdraw' || action === 'use')) {
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Por favor, habilite o GPS e aguarde sua localização ser encontrada para realizar esta ação.'}]);
        return;
    }

    if (action === 'return') {
        setReportModalOpen(true); 
        return;
    }
    
    const keyDocRef = doc(otherDb, 'keys', selectedKey.id);
    const newHistoryEntry = { action, timestamp: new Date().toLocaleString(), location: userLocation };
    let updateData = {};
    let userText = '', botText = '';

    if (action === 'withdraw') {
        userText = 'Retirar a chave';
        botText = `Chave **${selectedKey.name}** retirada com sucesso!`;
        updateData = { isWithUser: true, location: userLocation, history: arrayUnion(newHistoryEntry) };
    } else if (action === 'use') {
        userText = 'Registrar uso da chave';
        botText = `Uso da chave **${selectedKey.name}** registrado na sua localização atual.`;
        updateData = { location: userLocation, history: arrayUnion(newHistoryEntry) };
    }

    try {
        await updateDoc(keyDocRef, updateData);
        setChatHistory(prev => [...prev, {type: 'user', text: userText}, {type: 'bot', text: botText}]);
        setSelectedKey(prevKey => ({...prevKey, ...updateData}));
    } catch (error) {
        console.error('Erro ao atualizar a chave: ', error);
        setChatHistory(prev => [...prev, {type: 'bot', text: 'Ocorreu um erro ao tentar realizar a ação.'}]);
    }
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
            responseText = history.length > 0 ? '<ul style="padding-left: 20px; margin: 0;">' + history.slice().reverse().map(item => `<li><strong>${item.action.toUpperCase()}</strong> em ${item.timestamp}${item.report ? ` (<span style="color: red;">Relato: ${item.report}</span>)`: ''}</li>`).join('') + '</ul>' : 'Nenhum histórico de uso encontrado.';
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

      <ReportProblemModal 
        open={isReportModalOpen} 
        handleClose={() => setReportModalOpen(false)} 
        handleSubmit={handleReturnSubmit}
      />

    </Container>
  );
}

export default ChatPage;
