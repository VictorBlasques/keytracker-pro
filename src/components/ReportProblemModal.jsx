
import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
} from '@mui/material';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

function ReportProblemModal({ open, handleClose, handleSubmit }) {
  const [problems, setProblems] = useState({
    missing: false,
    damaged: false,
    wrong_location: false,
  });
  const [other, setOther] = useState('');

  const handleChange = (event) => {
    setProblems({ ...problems, [event.target.name]: event.target.checked });
  };

  const handleOtherChange = (event) => {
    setOther(event.target.value);
  };

  const onSubmit = () => {
    const selectedProblems = Object.keys(problems).filter((p) => problems[p]);
    if (other) {
      selectedProblems.push(`Outro: ${other}`);
    }
    handleSubmit(selectedProblems);
    handleClose();
    // Reset state
    setProblems({
      missing: false,
      damaged: false,
      wrong_location: false,
    });
    setOther('');
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="report-problem-modal-title"
    >
      <Box sx={style}>
        <Typography id="report-problem-modal-title" variant="h6" component="h2">
          Relatar um Problema na Devolução
        </Typography>
        <Typography sx={{ mt: 2 }}>
          Selecione os problemas que ocorreram:
        </Typography>
        <FormGroup>
          <FormControlLabel
            control={<Checkbox checked={problems.missing} onChange={handleChange} name="missing" />}
            label="Chave faltando"
          />
          <FormControlLabel
            control={<Checkbox checked={problems.damaged} onChange={handleChange} name="damaged" />}
            label="Chave danificada"
          />
          <FormControlLabel
            control={<Checkbox checked={problems.wrong_location} onChange={handleChange} name="wrong_location" />}
            label="Chave deixada em local incorreto"
          />
        </FormGroup>
        <TextField
          label="Outro problema"
          fullWidth
          margin="normal"
          value={other}
          onChange={handleOtherChange}
        />
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={handleClose} sx={{ mr: 1 }}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} variant="contained" color="primary">
            Enviar Relatório
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}

export default ReportProblemModal;
