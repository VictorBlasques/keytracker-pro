
import React, { useState, useEffect } from 'react';
import {
    Modal,
    Box,
    Typography,
    TextField,
    Button,
    Stack,
    Grid,
    Select,
    MenuItem,
    InputLabel,
    FormControl
} from '@mui/material';
import { IMaskInput } from 'react-imask';

// Custom adapter for react-imask with MUI
const TextMaskAdapter = React.forwardRef(function TextMaskAdapter(props, ref) {
    const { onChange, ...other } = props;
    return (
        <IMaskInput
            {...other}
            mask="-00.00000"
            definitions={{
                '#': /[1-9]/,
            }}
            inputRef={ref}
            onAccept={(value) => onChange({ target: { name: props.name, value } })}
            overwrite
        />
    );
});


const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

function AddKeyForm({ open, handleClose, handleAddKey }) {
    const [siteName, setSiteName] = useState('');
    const [siglaMovel, setSiglaMovel] = useState('');
    const [siglaFixa, setSiglaFixa] = useState('');
    const [address, setAddress] = useState('');
    const [storageLat, setStorageLat] = useState('');
    const [storageLng, setStorageLng] = useState('');
    const [keyUfs, setKeyUfs] = useState([]);
    const [keyMunicipios, setKeyMunicipios] = useState([]);
    const [keySelectedUf, setKeySelectedUf] = useState('');
    const [keySelectedMunicipio, setKeySelectedMunicipio] = useState('');

    useEffect(() => {
        fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')
          .then(response => response.json())
          .then(data => setKeyUfs(data.sort((a, b) => a.sigla.localeCompare(b.sigla))));
      }, []);
    
      useEffect(() => {
        if (keySelectedUf) {
          fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${keySelectedUf}/municipios`)
            .then(response => response.json())
            .then(data => setKeyMunicipios(data));
        }
      }, [keySelectedUf]);

    const handleSubmit = () => {
        const newKey = {
            name: siteName,
            siglaMovel,
            siglaFixa,
            address,
            uf: keySelectedUf,
            municipio: keySelectedMunicipio,
            storageLocation: {
                lat: parseFloat(storageLat.replace(',', '.')),
                lng: parseFloat(storageLng.replace(',', '.'))
            },
            status: 'em aprovação'
        };
        handleAddKey(newKey);
    };

    return (
        <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="add-key-modal-title"
            aria-describedby="add-key-modal-description"
        >
            <Box sx={style}>
                <Typography id="add-key-modal-title" variant="h6" component="h2">
                    Adicionar Nova Chave
                </Typography>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    <TextField label="Nome do Site" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                    <TextField 
                        label="Sigla Movel" 
                        value={siglaMovel} 
                        onChange={(e) => setSiglaMovel(e.target.value.toUpperCase())} 
                        inputProps={{ maxLength: 3, style: { textTransform: 'uppercase' } }}
                    />
                    <TextField label="Sigla Fixa" value={siglaFixa} onChange={(e) => setSiglaFixa(e.target.value)} />
                    <TextField label="Endereço" value={address} onChange={(e) => setAddress(e.target.value)} />
                    <FormControl fullWidth>
                        <InputLabel id="uf-select-label">UF</InputLabel>
                        <Select
                            labelId="uf-select-label"
                            id="uf-select"
                            value={keySelectedUf}
                            label="UF"
                            onChange={(e) => {
                                setKeySelectedUf(e.target.value);
                                setKeyMunicipios([]);
                                setKeySelectedMunicipio('');
                            }}
                        >
                            {keyUfs.map((uf) => (
                                <MenuItem key={uf.id} value={uf.sigla}>
                                    {uf.sigla}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth>
                        <InputLabel id="municipio-select-label">Município</InputLabel>
                        <Select
                            labelId="municipio-select-label"
                            id="municipio-select"
                            value={keySelectedMunicipio}
                            label="Município"
                            onChange={(e) => setKeySelectedMunicipio(e.target.value)}
                            disabled={!keySelectedUf}
                        >
                            {keyMunicipios.map((municipio) => (
                                <MenuItem key={municipio.id} value={municipio.nome}>
                                    {municipio.nome}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <TextField
                                label="Latitude (Armazenamento)"
                                value={storageLat}
                                onChange={(e) => setStorageLat(e.target.value)}
                                name="storageLat"
                                id="formatted-text-mask-input-lat"
                                InputProps={{
                                    inputComponent: TextMaskAdapter,
                                }}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                label="Longitude (Armazenamento)"
                                value={storageLng}
                                onChange={(e) => setStorageLng(e.target.value)}
                                name="storageLng"
                                id="formatted-text-mask-input-lng"
                                InputProps={{
                                    inputComponent: TextMaskAdapter,
                                }}
                            />
                        </Grid>
                    </Grid>
                    <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                        <Button variant="contained" onClick={handleSubmit}>Salvar</Button>
                        <Button variant="outlined" onClick={handleClose}>Cancelar</Button>
                    </Stack>
                </Stack>
            </Box>
        </Modal>
    );
}

export default AddKeyForm;
