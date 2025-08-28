import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Refresh,
  TrendingUp,
  Psychology
} from '@mui/icons-material';

import Dashboard from '../components/Dashboard';
import { dashboardAPI, createWebSocket } from '../services/api';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wsConnection, setWsConnection] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await dashboardAPI.getData();
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
      console.error('Dashboard data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const setupWebSocket = () => {
    try {
      const ws = createWebSocket();
      
      ws.onopen = () => {
        console.log('WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        // Handle real-time updates
        if (data.type === 'new_query' || data.type === 'query_assigned' || 
            data.type === 'workspace_updated' || data.type === 'feedback_submitted') {
          // Refresh dashboard data when there are updates
          fetchDashboardData();
        }
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('WebSocket disconnected');
        // Attempt to reconnect after 5 seconds
        setTimeout(() => {
          setupWebSocket();
        }, 5000);
      };
      
      setWsConnection(ws);
    } catch (err) {
      console.error('WebSocket setup error:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    setupWebSocket();

    return () => {
      if (wsConnection) {
        wsConnection.close();
      }
    };
  }, []);

  return (
    <Container maxWidth="xl" className="py-8">
      {/* Header */}
      <Box className="flex items-center justify-between mb-8">
        <Box>
          <Typography variant="h3" className="font-bold text-gray-800 mb-2">
            Analytics Dashboard
          </Typography>
          <Typography variant="h6" className="text-gray-600">
            Real-time insights into advisor performance and query analytics
          </Typography>
        </Box>
        
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchDashboardData}
          disabled={loading}
        >
          Refresh Data
        </Button>
      </Box>

      {/* Connection Status */}
      <Paper className="p-4 mb-6 bg-blue-50 border border-blue-200">
        <Box className="flex items-center space-x-2">
          <Box className={`w-3 h-3 rounded-full ${wsConnection ? 'bg-green-500' : 'bg-red-500'}`} />
          <Typography variant="body2" className="text-gray-700">
            {wsConnection ? 'Real-time updates connected' : 'Real-time updates disconnected'}
          </Typography>
        </Box>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" className="mb-6">
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading && !dashboardData && (
        <Box className="flex justify-center items-center h-64">
          <Box className="text-center">
            <CircularProgress size={60} className="mb-4" />
            <Typography variant="h6" className="text-gray-600">
              Loading dashboard data...
            </Typography>
          </Box>
        </Box>
      )}

      {/* Dashboard Content */}
      {dashboardData && (
        <Dashboard data={dashboardData} loading={loading} />
      )}

      {/* Empty State */}
      {!loading && !dashboardData && !error && (
        <Paper className="p-12 text-center">
          <Psychology className="text-gray-400 text-6xl mb-4" />
          <Typography variant="h5" className="font-bold text-gray-800 mb-2">
            No Data Available
          </Typography>
          <Typography variant="body1" className="text-gray-600 mb-6">
            Submit some queries to see analytics and performance metrics.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={fetchDashboardData}
          >
            Refresh Dashboard
          </Button>
        </Paper>
      )}

      {/* Footer Info */}
      <Paper className="mt-8 p-4 bg-gray-50">
        <Typography variant="body2" className="text-gray-600 text-center">
          Dashboard updates automatically every 30 seconds and on real-time events.
          Last updated: {new Date().toLocaleString()}
        </Typography>
      </Paper>
    </Container>
  );
};

export default DashboardPage;
