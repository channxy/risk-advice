import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  Chip,
  Paper
} from '@mui/material';
import { Send, Psychology, TrendingUp } from '@mui/icons-material';

const QueryForm = ({ onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.content.trim()) {
      newErrors.content = 'Query content is required';
    } else if (formData.content.length < 20) {
      newErrors.content = 'Query must be at least 20 characters long';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <Card className="card-shadow-lg max-w-4xl mx-auto">
      <CardContent className="p-8">
        <Box className="text-center mb-8">
          <Typography variant="h4" component="h1" className="font-bold text-gray-800 mb-2">
            Submit Your Query
          </Typography>
          <Typography variant="body1" className="text-gray-600">
            Get expert advice from our AI-powered advisor network
          </Typography>
        </Box>

        <form onSubmit={handleSubmit} className="space-y-6">
          <TextField
            fullWidth
            label="Query Title"
            variant="outlined"
            value={formData.title}
            onChange={handleChange('title')}
            error={!!errors.title}
            helperText={errors.title}
            placeholder="Brief title describing your query"
            className="mb-4"
          />

          <TextField
            fullWidth
            label="Query Details"
            variant="outlined"
            multiline
            rows={6}
            value={formData.content}
            onChange={handleChange('content')}
            error={!!errors.content}
            helperText={errors.content}
            placeholder="Describe your query in detail. Include context, specific questions, and any relevant background information."
            className="mb-6"
          />

          <Box className="flex items-center justify-between">
            <Box className="flex items-center space-x-4">
              <Chip
                icon={<Psychology />}
                label="AI Analysis"
                color="primary"
                variant="outlined"
              />
              <Chip
                icon={<TrendingUp />}
                label="Smart Routing"
                color="secondary"
                variant="outlined"
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Send />}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {loading ? 'Processing...' : 'Submit Query'}
            </Button>
          </Box>
        </form>

        <Paper className="mt-8 p-4 bg-blue-50 border-l-4 border-blue-400">
          <Typography variant="body2" className="text-blue-800">
            <strong>💡 Tip:</strong> Be specific about your domain (AI, policy, technical, business, etc.) 
            and include relevant context to help our AI route your query to the best advisors.
          </Typography>
        </Paper>
      </CardContent>
    </Card>
  );
};

export default QueryForm;
