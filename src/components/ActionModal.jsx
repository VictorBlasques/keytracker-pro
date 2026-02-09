import React, { useState, useRef } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  CircularProgress,
  Stack
} from '@mui/material';
import {
  CameraAlt as CameraAltIcon,
  Close as CloseIcon,
  ReportProblem as ReportProblemIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

const ActionModal = ({ open, handleClose, handleSubmit, action, requiresPhoto }) => {
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [problems, setProblems] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current.click();
  };

  const onSubmit = async () => {
    setIsSubmitting(true);
    await handleSubmit(action, photo, problems);
    setIsSubmitting(false);
    handleClose();
    // Reset state after submission
    setPhoto(null);
    setPreview(null);
    setProblems('');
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

  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 400,
          bgcolor: 'background.paper',
          borderRadius: '12px',
          boxShadow: 24,
          p: 4,
        }}
      >
        <IconButton
          onClick={handleClose}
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
          {requiresPhoto && (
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
                backgroundImage: `url(${preview})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              onClick={triggerFileUpload}
            >
              {!preview && (
                <>
                  <CameraAltIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
                  <Typography color="text.secondary">
                    Clique para adicionar uma foto
                  </Typography>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                ref={fileInputRef}
                onChange={handlePhotoChange}
              />
            </Box>
          )}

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
