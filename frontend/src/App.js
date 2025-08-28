import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  CssBaseline,
  ThemeProvider,
  createTheme
} from '@mui/material';
import {
  Home as HomeIcon,
  Dashboard as DashboardIcon,
  Psychology
} from '@mui/icons-material';

import Home from './pages/Home';
import DashboardPage from './pages/DashboardPage';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#3b82f6',
    },
    secondary: {
      main: '#8b5cf6',
    },
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

const Navigation = () => {
  return (
    <AppBar position="static" className="bg-white shadow-sm">
      <Container maxWidth="xl">
        <Toolbar className="px-0">
          <Box className="flex items-center space-x-2 mr-8">
            <Psychology className="text-blue-600 text-2xl" />
            <Typography variant="h6" className="font-bold text-gray-800">
              AdvisorConnect
            </Typography>
          </Box>
          
          <Box className="flex items-center space-x-4 flex-1">
            <Button
              component={Link}
              to="/"
              startIcon={<HomeIcon />}
              className="text-gray-700 hover:text-blue-600"
            >
              Submit Query
            </Button>
            <Button
              component={Link}
              to="/dashboard"
              startIcon={<DashboardIcon />}
              className="text-gray-700 hover:text-blue-600"
            >
              Dashboard
            </Button>
          </Box>
          
          <Box className="flex items-center space-x-2">
            <Typography variant="body2" className="text-gray-600">
              AI-Powered Advisor Routing
            </Typography>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box className="min-h-screen bg-gray-50">
          <Navigation />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
