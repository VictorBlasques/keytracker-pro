import { createTheme } from '@mui/material/styles';

// Definição da nova paleta de cores
const theme = createTheme({
  palette: {
    primary: {
      main: '#673ab7', // Roxo principal
    },
    secondary: {
      main: '#2196f3', // Azul secundário
    },
    background: {
      default: '#f4f6f8', // Um branco levemente acinzentado para o fundo
      paper: '#ffffff',   // Branco puro para superfícies como cards
    },
    text: {
      primary: '#333333',
      secondary: '#555555',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
        fontWeight: 700,
    },
    h5: {
        fontWeight: 600,
    },
    h6: {
        fontWeight: 600,
    }
  },
  components: {
    MuiAppBar: {
        styleOverrides: {
            root: {
                backgroundColor: '#673ab7', // Garante que a AppBar use a cor primária
            }
        }
    }
  }
});

export default theme;
