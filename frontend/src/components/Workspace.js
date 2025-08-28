import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Chip,
  Paper,
  Divider,
  Alert,
  CircularProgress,
  Grid
} from '@mui/material';
import {
  Edit,
  Save,
  Send,
  Psychology,
  Person,
  AutoAwesome,
  CheckCircle,
  Warning
} from '@mui/icons-material';

const Workspace = ({ workspace, onUpdate, loading = false }) => {
  const [aiDraft, setAiDraft] = useState('');
  const [finalResponse, setFinalResponse] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (workspace) {
      setAiDraft(workspace.ai_draft || '');
      setFinalResponse(workspace.final_response || '');
    }
  }, [workspace]);

  const handleSave = () => {
    onUpdate({
      query_id: workspace.query.id,
      ai_draft: aiDraft,
      final_response: finalResponse,
      status: 'in_progress'
    });
    setIsEditing(false);
  };

  const handleSubmit = () => {
    onUpdate({
      query_id: workspace.query.id,
      final_response: finalResponse,
      status: 'completed'
    });
  };

  if (!workspace) {
    return (
      <Box className="flex justify-center items-center h-64">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="space-y-6">
      {/* Query Information */}
      <Card className="card-shadow">
        <CardContent className="p-6">
          <Typography variant="h5" className="font-bold text-gray-800 mb-2">
            {workspace.query.title}
          </Typography>
          <Typography variant="body1" className="text-gray-600 mb-4">
            {workspace.query.content}
          </Typography>
          
          <Box className="flex items-center space-x-4">
            <Chip
              label={`Domain: ${workspace.query.domain || 'General'}`}
              color="primary"
              variant="outlined"
            />
            <Chip
              label={`Complexity: ${workspace.query.complexity_score?.toFixed(0) || '50'}`}
              color="secondary"
              variant="outlined"
            />
            <Chip
              label={`Status: ${workspace.query.status}`}
              color={workspace.query.status === 'completed' ? 'success' : 'warning'}
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Assigned Advisor */}
      {workspace.assigned_advisor && (
        <Card className="card-shadow">
          <CardContent className="p-6">
            <Typography variant="h6" className="font-bold text-gray-800 mb-4 flex items-center">
              <Person className="mr-2 text-blue-600" />
              Assigned Advisor
            </Typography>
            
            <Box className="flex items-center space-x-4">
              <Avatar className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600">
                {workspace.assigned_advisor.name.split(' ').map(n => n[0]).join('')}
              </Avatar>
              <Box>
                <Typography variant="h6" className="font-medium">
                  {workspace.assigned_advisor.name}
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  {workspace.assigned_advisor.department} • {workspace.assigned_advisor.expertise_level}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* AI Draft */}
      <Card className="card-shadow">
        <CardContent className="p-6">
          <Box className="flex items-center justify-between mb-4">
            <Typography variant="h6" className="font-bold text-gray-800 flex items-center">
              <AutoAwesome className="mr-2 text-purple-600" />
              AI Generated Draft
            </Typography>
            <Chip
              icon={<Psychology />}
              label="AI Generated"
              color="secondary"
              variant="outlined"
            />
          </Box>
          
          <Paper className="p-4 bg-purple-50 border border-purple-200">
            <Typography variant="body1" className="text-gray-800 whitespace-pre-wrap">
              {aiDraft || 'No AI draft available yet.'}
            </Typography>
          </Paper>
        </CardContent>
      </Card>

      {/* Final Response Editor */}
      <Card className="card-shadow">
        <CardContent className="p-6">
          <Box className="flex items-center justify-between mb-4">
            <Typography variant="h6" className="font-bold text-gray-800 flex items-center">
              <Edit className="mr-2 text-green-600" />
              Final Response
            </Typography>
            <Box className="flex items-center space-x-2">
              {isEditing && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
              )}
              {isEditing ? (
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Save />}
                  onClick={handleSave}
                  disabled={loading}
                >
                  Save
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Edit />}
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              )}
            </Box>
          </Box>

          {isEditing ? (
            <TextField
              fullWidth
              multiline
              rows={8}
              variant="outlined"
              value={finalResponse}
              onChange={(e) => setFinalResponse(e.target.value)}
              placeholder="Edit the final response here..."
              className="mb-4"
            />
          ) : (
            <Paper className="p-4 bg-green-50 border border-green-200">
              <Typography variant="body1" className="text-gray-800 whitespace-pre-wrap">
                {finalResponse || 'No final response yet. Click Edit to add your response.'}
              </Typography>
            </Paper>
          )}

          {workspace.query.status !== 'completed' && finalResponse && (
            <Box className="mt-4 flex justify-end">
              <Button
                variant="contained"
                color="success"
                startIcon={<Send />}
                onClick={handleSubmit}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                Submit Final Response
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Status Alerts */}
      {workspace.query.status === 'completed' && (
        <Alert severity="success" icon={<CheckCircle />}>
          This query has been completed and the final response has been submitted.
        </Alert>
      )}

      {workspace.query.status === 'in_progress' && (
        <Alert severity="info" icon={<Warning />}>
          This query is currently being worked on. The advisor is reviewing and refining the response.
        </Alert>
      )}

      {loading && (
        <Box className="flex justify-center">
          <CircularProgress />
        </Box>
      )}
    </Box>
  );
};

export default Workspace;
