import React, { useState, useRef, useEffect } from 'react';
import {
  Paper,
  IconButton,
  TextField,
  Typography,
  Box,
  CircularProgress, // Importa o componente de progresso circular
} from '@mui/material';
import { Close as CloseIcon, Send as SendIcon } from '@mui/icons-material';
import useChatbot from '../hooks/useChatbot';
import { marked } from 'marked';

function Chatbot({ isOpen, onClose, aichat_context }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Estado para o loading
  const { getResponse } = useChatbot();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const keyName = aichat_context?.name || 'esta chave';
      const welcomeText = `Olá! Sou a IA do KeyTracker. Como posso ajudar com a chave **${keyName}**?\n\n**Você pode perguntar, por exemplo:**\n* Qual o status atual?\n* Quem foi a última pessoa a usar?\n* Mostre o histórico de uso completo.`;
      
      const welcomeHtml = marked(welcomeText);
      const welcomeMessage = { sender: 'bot', text: welcomeHtml };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, messages.length, aichat_context]);

  const handleSend = async () => {
    // Impede o envio de novas mensagens enquanto a IA responde
    if (input.trim() && !isLoading) {
      const userMessage = { sender: 'user', text: input };
      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsLoading(true); // Ativa o loading

      try {
        const botResponseText = await getResponse(input, aichat_context);
        if (botResponseText) {
          const botResponseHtml = marked(botResponseText);
          const botMessage = { sender: 'bot', text: botResponseHtml };
          setMessages((prev) => [...prev, botMessage]);
        }
      } catch (error) {
        console.error("Error getting bot response:", error);
        const errorMessage = { 
          sender: 'bot', 
          text: "Desculpe, ocorreu um erro ao buscar a resposta."
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsLoading(false); // Desativa o loading em todos os casos
      }
    }
  };

  if (!isOpen) return null;

  return (
    <Paper 
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: '90px',
        right: '20px',
        width: '350px',
        height: '500px',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '15px',
        overflow: 'hidden',
        zIndex: 1100,
        transition: 'transform 0.3s ease-in-out',
        transform: isOpen ? 'scale(1)' : 'scale(0)',
      }}
    >
      <Box 
        sx={{ 
          p: 2, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          backgroundColor: 'primary.main', 
          color: 'white' 
        }}
      >
        <Typography variant="h6">KeyManager AI</Typography>
        <IconButton onClick={onClose} color="inherit">
          <CloseIcon />
        </IconButton>
      </Box>
      <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', backgroundColor: '#f5f5f5' }}>
        {messages.map((msg, index) => (
          <Box 
            key={index} 
            sx={{ 
              mb: 2, 
              p: 1.5, 
              borderRadius: '10px', 
              backgroundColor: msg.sender === 'user' ? '#e3f2fd' : 'white', 
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', 
              float: msg.sender === 'user' ? 'right' : 'left',
              clear: 'both',
              maxWidth: '80%',
            }}
          >
            <Typography 
              variant="body1" 
              dangerouslySetInnerHTML={{ __html: msg.sender === 'user' ? msg.text : msg.text }}
            />
          </Box>
        ))}

        {/* Indicador de Loading */}
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', p: 1.5, float: 'left' }}>
            <CircularProgress size={20} sx={{ mr: 1.5 }} />
            <Typography variant="body2" color="text.secondary">
              A IA está digitando...
            </Typography>
          </Box>
        )}

        <div ref={messagesEndRef} />
      </Box>
      <Box sx={{ p: 1, display: 'flex', alignItems: 'center', borderTop: '1px solid #ddd' }}>
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Digite sua mensagem..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          disabled={isLoading} // Desabilita o input durante o loading
        />
        <IconButton color="primary" onClick={handleSend} sx={{ ml: 1 }} disabled={isLoading}>
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
}

export default Chatbot;
