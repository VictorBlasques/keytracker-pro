
import React, { useState, useEffect } from 'react';
import { otherDb } from '../firebase';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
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
    CircularProgress,
    Box
} from '@mui/material';

function Approval() {
    const [keysToApprove, setKeysToApprove] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(otherDb, 'keys'), (snapshot) => {
            const keysArray = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(key => key.status === 'em aprovação');
            setKeysToApprove(keysArray);
            setLoading(false);
        }, () => setLoading(false));
        return () => unsubscribe();
    }, []);

    const approveKey = async (keyId) => {
        const keyRef = doc(otherDb, 'keys', keyId);
        try {
            await updateDoc(keyRef, {
                status: 'available'
            });
            alert('Chave aprovada com sucesso!');
        } catch (error) {
            console.error("Error updating document: ", error);
            alert('Falha ao aprovar a chave.');
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" sx={{ mb: 4 }}>Aprovação de Chaves</Typography>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>
            ) : (
                <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 640 }}>
                        <Table stickyHeader aria-label="sticky table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Nome do Site</TableCell>
                                    <TableCell>Sigla Movel</TableCell>
                                    <TableCell>Sigla Fixa</TableCell>
                                    <TableCell>Endereço</TableCell>
                                    <TableCell>Município/UF</TableCell>
                                    <TableCell>Ações</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {keysToApprove.length > 0 ? keysToApprove.map((key) => (
                                    <TableRow hover role="checkbox" tabIndex={-1} key={key.id}>
                                        <TableCell>{key.name}</TableCell>
                                        <TableCell>{key.siglaMovel}</TableCell>
                                        <TableCell>{key.siglaFixa}</TableCell>
                                        <TableCell>{key.address}</TableCell>
                                        <TableCell>{key.municipio}/{key.uf}</TableCell>
                                        <TableCell>
                                            <Button 
                                                variant="contained" 
                                                color="success"
                                                onClick={() => approveKey(key.id)}
                                            >
                                                Aprovar
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">
                                            Nenhuma chave para aprovação.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}
        </Container>
    );
}

export default Approval;
