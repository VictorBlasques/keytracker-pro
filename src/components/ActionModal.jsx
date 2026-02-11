import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  CircularProgress,
  Stack,
} from '@mui/material';
import {
  CameraAlt as CameraAltIcon,
  Close as CloseIcon,
  ReportProblem as ReportProblemIcon,
  CheckCircle as CheckCircleIcon,
  Replay as ReplayIcon,
} from '@mui/icons-material';

const ActionModal = ({ open, handleClose, handleSubmit, action, requiresPhoto }) => {
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [problems, setProblems] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
    } catch (error) {
      console.error('Error accessing camera:', error);
      // TODO: Show an error message to the user
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      canvas.toBlob((blob) => {
        const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
        setPhoto(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result);
        };
        reader.readAsDataURL(file);
        stopCamera();
      }, 'image/jpeg');
    }
  };

  const resetPhoto = () => {
    setPhoto(null);
    setPreview(null);
  };

  const onModalClose = () => {
    stopCamera();
    resetPhoto(); // Also reset photo on close
    setProblems('');
    handleClose();
  };
  
  useEffect(() => {
    // Cleanup on component unmount or modal close
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const onSubmit = async () => {
    setIsSubmitting(true);
    await handleSubmit(action, photo, problems);
    setIsSubmitting(false);
    onModalClose();
  };

  const isSubmitDisabled = () => {
    if (isSubmitting) return true;
    if (requiresPhoto && !photo) return true;
    return false;
  };

  const getTitle = () => {
    switch (action) {
      case 'withdraw':
        return 'Retirar Chave';
      case 'use':
        return 'Registrar Ponto de Uso';
      case 'return':
        return 'Devolver Chave';
      default:
        return 'Confirmar Ação';
    }
  };

  const renderPhotoSection = () => {
    if (preview) {
      return (
        <Box sx={{ position: 'relative', height: 200, borderRadius: '8px', overflow: 'hidden' }}>
          <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <IconButton
            onClick={resetPhoto}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
            }}
          >
            <ReplayIcon sx={{ color: 'white' }} />
          </IconButton>
        </Box>
      );
    }

    if (stream) {
      return (
        <Box sx={{ position: 'relative', height: 200, borderRadius: '8px', overflow: 'hidden' }}>
          <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <Button
            variant="contained"
            onClick={handleCapture}
            sx={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
            }}
            startIcon={<CameraAltIcon />}
          >
            Tirar Foto
          </Button>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          border: '2px dashed',
          borderColor: 'divider',
          borderRadius: '8px',
          height: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          cursor: 'pointer',
          bgcolor: 'action.hover',
        }}
        onClick={startCamera}
      >
        <CameraAltIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
        <Typography color="text.secondary">Clique para abrir a câmera</Typography>
      </Box>
    );
  };

  return (
    <Modal open={open} onClose={onModalClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 400,
          maxWidth: '90vw',
          bgcolor: 'background.paper',
          borderRadius: '12px',
          boxShadow: 24,
          p: 4,
        }}
      >
        <IconButton
          onClick={onModalClose}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
          }}
        >
          <CloseIcon />
        </IconButton>

        <Typography variant="h5" component="h2" fontWeight="bold" gutterBottom>
          {getTitle()}
        </Typography>

        <Stack spacing={3}>
          {requiresPhoto && renderPhotoSection()}
          
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {action === 'return' && (
            <TextField
              label="Relatar problemas (opcional)"
              multiline
              rows={3}
              value={problems}
              onChange={(e) => setProblems(e.target.value)}
              fullWidth
              InputProps={{
                startAdornment: (
                  <ReportProblemIcon color="action" sx={{ mr: 1 }} />
                ),
              }}
            />
          )}

          <Button
            variant="contained"
            color="primary"
            onClick={onSubmit}
            disabled={isSubmitDisabled()}
            fullWidth
            size="large"
            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <CheckCircleIcon />}
          >
            {isSubmitting ? 'Enviando...' : 'Confirmar'}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

export default ActionModal;
