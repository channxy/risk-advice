import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Assignment,
  Psychology,
  TrendingUp,
  CheckCircle
} from '@mui/icons-material';

import QueryForm from '../components/QueryForm';
import AdvisorSelection from '../components/AdvisorSelection';
import Workspace from '../components/Workspace';
import FeedbackForm from '../components/FeedbackForm';
import { queryAPI, workspaceAPI, feedbackAPI } from '../services/api';

const steps = [
  { label: 'Submit Query', icon: <Assignment /> },
  { label: 'AI Analysis & Routing', icon: <Psychology /> },
  { label: 'Advisor Selection', icon: <TrendingUp /> },
  { label: 'Collaborative Workspace', icon: <Assignment /> },
  { label: 'Feedback', icon: <CheckCircle /> }
];

const Home = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form data
  const [queryData, setQueryData] = useState(null);
  const [routingResult, setRoutingResult] = useState(null);
  const [selectedAdvisorId, setSelectedAdvisorId] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const handleQuerySubmit = async (formData) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await queryAPI.submit(formData);
      setQueryData(formData);
      setRoutingResult(response.data);
      setActiveStep(1);
      setSuccess('Query submitted successfully! AI is analyzing and routing...');
    } catch (err) {
      setError('Failed to submit query. Please try again.');
      console.error('Query submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdvisorSelection = async (advisorId) => {
    setLoading(true);
    setError('');
    
    try {
      await queryAPI.assign(routingResult.query_id, advisorId);
      setSelectedAdvisorId(advisorId);
      setActiveStep(2);
      setSuccess('Advisor assigned successfully! Loading workspace...');
      
      // Load workspace
      const workspaceResponse = await workspaceAPI.getWorkspace(routingResult.query_id);
      setWorkspace(workspaceResponse.data);
    } catch (err) {
      setError('Failed to assign advisor. Please try again.');
      console.error('Advisor assignment error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkspaceUpdate = async (updateData) => {
    setLoading(true);
    setError('');
    
    try {
      await workspaceAPI.updateWorkspace(routingResult.query_id, updateData);
      
      // Reload workspace
      const workspaceResponse = await workspaceAPI.getWorkspace(routingResult.query_id);
      setWorkspace(workspaceResponse.data);
      
      if (updateData.status === 'completed') {
        setActiveStep(3);
        setSuccess('Query completed! Please provide feedback.');
      } else {
        setSuccess('Workspace updated successfully!');
      }
    } catch (err) {
      setError('Failed to update workspace. Please try again.');
      console.error('Workspace update error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (feedbackData) => {
    setLoading(true);
    setError('');
    
    try {
      await feedbackAPI.submit(feedbackData);
      setFeedbackSubmitted(true);
      setActiveStep(4);
      setSuccess('Feedback submitted successfully! Thank you for your input.');
    } catch (err) {
      setError('Failed to submit feedback. Please try again.');
      console.error('Feedback submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setActiveStep(0);
    setQueryData(null);
    setRoutingResult(null);
    setSelectedAdvisorId(null);
    setWorkspace(null);
    setFeedbackSubmitted(false);
    setError('');
    setSuccess('');
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <QueryForm
            onSubmit={handleQuerySubmit}
            loading={loading}
          />
        );
      
      case 1:
        return (
          <AdvisorSelection
            matches={routingResult?.matches || []}
            classification={routingResult?.classification || {}}
            onSelectAdvisor={handleAdvisorSelection}
            selectedAdvisorId={selectedAdvisorId}
          />
        );
      
      case 2:
        return (
          <Workspace
            workspace={workspace}
            onUpdate={handleWorkspaceUpdate}
            loading={loading}
          />
        );
      
      case 3:
        return (
          <FeedbackForm
            query={workspace?.query}
            advisor={workspace?.assigned_advisor}
            onSubmit={handleFeedbackSubmit}
            loading={loading}
            submitted={feedbackSubmitted}
          />
        );
      
      case 4:
        return (
          <Box className="text-center py-12">
            <CheckCircle className="text-green-600 text-6xl mb-4" />
            <Typography variant="h4" className="font-bold text-gray-800 mb-4">
              Process Complete!
            </Typography>
            <Typography variant="body1" className="text-gray-600 mb-8">
              Your query has been processed, routed to the best advisor, and completed successfully.
            </Typography>
            <button
              onClick={resetFlow}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Submit New Query
            </button>
          </Box>
        );
      
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" className="py-8">
      {/* Header */}
      <Box className="text-center mb-8">
        <Typography variant="h3" className="font-bold text-gray-800 mb-2">
          AdvisorConnect GenAI
        </Typography>
        <Typography variant="h6" className="text-gray-600">
          AI-Powered Expert Advisor Routing & Collaboration Platform
        </Typography>
      </Box>

      {/* Stepper */}
      <Paper className="p-6 mb-8 card-shadow">
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((step, index) => (
            <Step key={index}>
              <StepLabel icon={step.icon}>
                {step.label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Error/Success Messages */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError('')}
      >
        <Alert severity="error" onClose={() => setError('')}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={() => setSuccess('')}
      >
        <Alert severity="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
      </Snackbar>

      {/* Step Content */}
      <Box className="min-h-[600px]">
        {renderStepContent()}
      </Box>

      {/* Progress Indicator */}
      {loading && (
        <Box className="fixed top-4 right-4 z-50">
          <Paper className="p-3 bg-blue-600 text-white rounded-lg shadow-lg">
            <Typography variant="body2">
              Processing...
            </Typography>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default Home;
