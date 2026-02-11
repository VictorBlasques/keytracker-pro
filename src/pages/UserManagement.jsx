import React, { useState, useEffect } from 'react';
import { 
    collection, 
    getDocs, 
    updateDoc, 
    doc 
} from 'firebase/firestore';
import { otherDb } from '../firebase';
import { 
    Container, 
    Typography, 
    Paper, 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Button, 
    Modal, 
    Box, 
    TextField, 
    Select, 
    MenuItem, 
    FormControl, 
    InputLabel, 
    CircularProgress,
    Chip
} from '@mui/material';
import { toast } from 'react-toastify';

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

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const usersCollection = collection(otherDb, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersList);
    } catch (error) {
      toast.error("Erro ao buscar usuários.");
      console.error("Error fetching users: ", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (user) => {
    setCurrentUser({...user, vencimento: user.vencimento ? user.vencimento.split('T')[0] : ''});
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentUser(null);
  };

  const handleSave = async () => {
    if (!currentUser) return;

    try {
        const userDocRef = doc(otherDb, 'users', currentUser.id);
        const updateData = {
            nivel: currentUser.nivel,
            status: currentUser.status,
            vencimento: currentUser.vencimento ? currentUser.vencimento : null
        };
        await updateDoc(userDocRef, updateData);
        toast.success("Usuário atualizado com sucesso!");
        handleClose();
        fetchUsers(); // Re-fetch users to show updated data
    } catch (error) {
        toast.error("Erro ao atualizar usuário.");
        console.error("Error updating user: ", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentUser(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 4 }}>Gerenciamento de Usuários</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Empresa</TableCell>
              <TableCell>UF</TableCell>
              <TableCell>Nível</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Vencimento</TableCell>
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.nome}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.empresa}</TableCell>
                <TableCell>{user.uf}</TableCell>
                <TableCell>{user.nivel}</TableCell>
                <TableCell>
                    <Chip 
                        label={user.status ? 'Ativo' : 'Inativo'} 
                        color={user.status ? 'success' : 'error'} 
                    />
                </TableCell>
                <TableCell>{user.vencimento ? new Date(user.vencimento).toLocaleDateString('pt-BR') : 'N/A'}</TableCell>
                <TableCell>
                  <Button variant="contained" color="primary" onClick={() => handleOpen(user)}>
                    Editar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {currentUser && (
        <Modal open={open} onClose={handleClose}>
          <Box sx={style}>
            <Typography variant="h6" sx={{ mb: 2 }}>Editar Usuário: {currentUser.nome}</Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Nível</InputLabel>
              <Select name="nivel" value={currentUser.nivel} label="Nível" onChange={handleChange}>
                <MenuItem value="1">Usuário</MenuItem>
                <MenuItem value="2">Técnico</MenuItem>
                <MenuItem value="3">Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Status</InputLabel>
              <Select name="status" value={currentUser.status} label="Status" onChange={handleChange}>
                <MenuItem value={true}>Ativo</MenuItem>
                <MenuItem value={false}>Inativo</MenuItem>
              </Select>
            </FormControl>
            <TextField
                fullWidth
                label="Data de Vencimento"
                type="date"
                name="vencimento"
                value={currentUser.vencimento || ''}
                onChange={handleChange}
                InputLabelProps={{
                    shrink: true,
                }}
                sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button onClick={handleClose} sx={{ mr: 1 }}>Cancelar</Button>
                <Button variant="contained" onClick={handleSave}>Salvar</Button>
            </Box>
          </Box>
        </Modal>
      )}
    </Container>
  );
}

export default UserManagement;
