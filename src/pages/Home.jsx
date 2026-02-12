
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { otherDb } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import {
    Typography, 
    Grid, 
    Chip, 
    FormControl, 
    InputLabel, 
    Select, 
    MenuItem, 
    Button, 
    TextField, 
    Box, 
    useTheme,
    CircularProgress,
    Paper,
    InputAdornment,
    Container,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    TablePagination
} from '@mui/material';
import {
    VpnKey as KeyIcon, 
    LockOpen as AvailableIcon, 
    Lock as InUseIcon,
    HourglassEmpty as PendingIcon, // Icon for pending status
    Search as SearchIcon,
    Clear as ClearIcon,
    Person as PersonIcon
} from '@mui/icons-material';

function Home() {
  const theme = useTheme();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [selectedUf, setSelectedUf] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(otherDb, 'keys'), (snapshot) => {
      const keysArray = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setKeys(keysArray);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')
      .then(response => response.json())
      .then(data => setUfs(data.sort((a, b) => a.sigla.localeCompare(b.sigla))));
  }, []);

  useEffect(() => {
    if (selectedUf) {
      fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedUf}/municipios`)
        .then(response => response.json())
        .then(data => setMunicipios(data));
    } else {
      setMunicipios([]);
    }
  }, [selectedUf]);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredKeys = useMemo(() => {
    return keys
      .filter(key => {
          const searchMatch = searchTerm ? 
              (key.name && key.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
              (key.siglaMovel && key.siglaMovel.toLowerCase().includes(searchTerm.toLowerCase())) ||
              (key.siglaFixa && key.siglaFixa.toLowerCase().includes(searchTerm.toLowerCase()))
              : true;
          const ufMatch = selectedUf ? key.uf === selectedUf : true;
          const municipioMatch = selectedMunicipio ? key.municipio === selectedMunicipio : true;
          return searchMatch && ufMatch && municipioMatch;
      })
      .sort((a, b) => {
          if (orderBy) {
            const aValue = a[orderBy] || '';
            const bValue = b[orderBy] || '';
            const isAsc = order === 'asc';
            if (bValue < aValue) return isAsc ? 1 : -1;
            if (bValue > aValue) return isAsc ? -1 : 1;
          }
          return 0;
      });
  }, [searchTerm, selectedUf, selectedMunicipio, keys, order, orderBy]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedUf('');
    setSelectedMunicipio('');
  };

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

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: '12px' }}>
        <Typography variant="h5" component="h1" fontWeight="bold">Painel de Chaves</Typography>
        <Typography variant="subtitle1" color="text.secondary">Filtre e encontre chaves com facilidade.</Typography>
        <Grid container spacing={2} sx={{ mt: 2 }} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField 
                fullWidth 
                label="Buscar por Nome, Sigla Movel ou Sigla Fixa"
                variant="outlined" 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)}
                InputProps={{
                    startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
                <InputLabel>UF</InputLabel>
                <Select value={selectedUf} label="UF" onChange={e => { setSelectedUf(e.target.value); setSelectedMunicipio(''); }}>
                <MenuItem value=""><em>Todos</em></MenuItem>
                {ufs.map(uf => <MenuItem key={uf.id} value={uf.sigla}>{uf.sigla}</MenuItem>)}
                </Select>
            </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
            <FormControl fullWidth disabled={!selectedUf}>
                <InputLabel>Município</InputLabel>
                <Select value={selectedMunicipio} label="Município" onChange={e => setSelectedMunicipio(e.target.value)}>
                <MenuItem value=""><em>Todos</em></MenuItem>
                {municipios.map(m => <MenuItem key={m.id} value={m.nome}>{m.nome}</MenuItem>)}
                </Select>
            </FormControl>
            </Grid>
            <Grid item xs={12} sm={2}>
            <Button fullWidth variant="outlined" onClick={handleClearFilters} sx={{ height: '56px' }} startIcon={<ClearIcon />}>Limpar</Button>
            </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>
      ) : (
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: '12px' }}>
            <TableContainer sx={{ maxHeight: 640 }}>
                <Table stickyHeader aria-label="sticky table">
                    <TableHead>
                        <TableRow>
                            <TableCell style={{ minWidth: 170 }}>
                                <TableSortLabel active={orderBy === 'name'} direction={orderBy === 'name' ? order : 'asc'} onClick={(e) => handleRequestSort(e, 'name')}>
                                    Chave
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell style={{ minWidth: 200 }}>
                                <TableSortLabel active={orderBy === 'municipio'} direction={orderBy === 'municipio' ? order : 'asc'} onClick={(e) => handleRequestSort(e, 'municipio')}>
                                    Localização / Usuário
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>Ações</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {(rowsPerPage > 0
                            ? filteredKeys.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            : filteredKeys
                        ).map((key) => (
                            <TableRow hover role="checkbox" tabIndex={-1} key={key.id}>
                                <TableCell component="th" scope="row">
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                      <KeyIcon sx={{ mr: 1.5, color: 'text.secondary' }} />
                                      <Box>
                                          <Typography variant="body2" fontWeight="bold">{key.name}</Typography>
                                          <Typography variant="caption" color="text.secondary">{key.siglaMovel} - {key.siglaFixa}</Typography>
                                      </Box>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                    {getStatusChip(key.status)}
                                </TableCell>
                                <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                                        <PersonIcon sx={{ mr: 1, color: 'text.secondary'}} fontSize='small' />
                                        <Typography variant="body2">
                                            {key.status === 'in use' ? `Com: ${key.lastUsedBy || 'Não informado'}` : `${key.municipio}, ${key.uf}`}
                                        </Typography>
                                    </Box>
                                </TableCell>
                                <TableCell>
                                    <Button component={Link} to={`/key/${key.id}`} variant="contained" size="small" startIcon={<KeyIcon />}>
                                        Gerenciar
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filteredKeys.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">Nenhuma chave encontrada com os filtros atuais.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={filteredKeys.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Chaves por página:"
            />
        </Paper>
      )}
    </Container>
  );
}

export default Home;
