import React, { useState, useEffect, useRef } from 'react';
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
    FormControl,
    IconButton
} from '@mui/material';
import { IMaskInput } from 'react-imask';
import { PhotoCamera, Replay } from '@mui/icons-material';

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
    maxHeight: '90vh', 
    overflowY: 'auto'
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
    const [photo, setPhoto] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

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

    useEffect(() => {
        if (showCamera) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    if(videoRef.current) videoRef.current.srcObject = stream;
                })
                .catch(err => console.error("Error accessing camera: ", err));
        } else {
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
        }
    }, [showCamera]);

    const resetForm = () => {
        setSiteName('');
        setSiglaMovel('');
        setSiglaFixa('');
        setAddress('');
        setKeySelectedUf('');
        setKeySelectedMunicipio('');
        setStorageLat('');
        setStorageLng('');
        setPhoto(null);
        setShowCamera(false);
    };

    const handleTakePhoto = () => {
        const context = canvasRef.current.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 300, 200);
        canvasRef.current.toBlob(blob => {
            setPhoto(blob);
        });
        setShowCamera(false);
    };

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
            status: 'em aprovação',
            photo
        };
        handleAddKey(newKey);
        resetForm();
    };

    const handleCancel = () => {
        resetForm();
        handleClose();
    }

    return (
        <Modal
            open={open}
            onClose={handleCancel}
            aria-labelledby="add-key-modal-title"
            aria-describedby="add-key-modal-description"
        >
            <Box sx={style}>
                <Typography id="add-key-modal-title" variant="h6" component="h2">
                    Adicionar Nova Chave
                </Typography>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    <TextField label="Nome do Site" value={siteName} onChange={(e) => setSiteName(e.target.value)} fullWidth/>
                    <TextField 
                        label="Sigla Movel" 
                        value={siglaMovel} 
                        onChange={(e) => setSiglaMovel(e.target.value.toUpperCase())} 
                        inputProps={{ maxLength: 3, style: { textTransform: 'uppercase' } }}
                        fullWidth
                    />
                    <TextField label="Sigla Fixa" value={siglaFixa} onChange={(e) => setSiglaFixa(e.target.value)} fullWidth/>
                    <TextField label="Endereço" value={address} onChange={(e) => setAddress(e.target.value)} fullWidth/>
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
                    <Grid fullWidth spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                label="Latitude"
                                value={storageLat}
                                onChange={(e) => setStorageLat(e.target.value)}
                                name="storageLat"
                                id="formatted-text-mask-input-lat"
                                InputProps={{
                                    inputComponent: TextMaskAdapter,
                                }}
                                fullWidth
                            />
                        </Grid>
                        <Grid item xs={12} sx={{ mt: 2 }}>
                            <TextField
                                label="Longitude"
                                value={storageLng}
                                onChange={(e) => setStorageLng(e.target.value)}
                                name="storageLng"
                                id="formatted-text-mask-input-lng"
                                InputProps={{
                                    inputComponent: TextMaskAdapter,
                                }}
                                fullWidth
                            />
                        </Grid>
                    </Grid>
                    {showCamera ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <video ref={videoRef} autoPlay style={{ width: '300px', height: '200px', borderRadius: '8px' }} />
                            <Button onClick={handleTakePhoto} variant="contained" startIcon={<PhotoCamera />} sx={{mt: 1}}>Tirar Foto</Button>
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            {photo && <img src={URL.createObjectURL(photo)} alt="preview" style={{ width: '300px', height: 'auto', borderRadius: '8px', marginBottom: '8px' }}/>}
                            <Button onClick={() => setShowCamera(true)} variant="outlined" startIcon={photo ? <Replay /> : <PhotoCamera />}>
                                {photo ? 'Tirar Novamente' : 'Adicionar Foto'}
                            </Button>
                        </Box>
                    )}
                     <canvas ref={canvasRef} style={{ display: 'none' }} width="300" height="200"/>
                    <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                        <Button variant="contained" onClick={handleSubmit}>Salvar</Button>
                        <Button variant="outlined" onClick={handleCancel}>Cancelar</Button>
                    </Stack>
                </Stack>
            </Box>
        </Modal>
    );
}

export default AddKeyForm;
