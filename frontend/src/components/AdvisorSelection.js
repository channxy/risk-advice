import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Chip,
  LinearProgress,
  Grid,
  Paper,
  Divider
} from '@mui/material';
import {
  Star,
  Psychology,
  TrendingUp,
  Person,
  Email,
  Business,
  CheckCircle
} from '@mui/icons-material';

const AdvisorSelection = ({ matches, classification, onSelectAdvisor, selectedAdvisorId }) => {
  const getScoreColor = (score) => {
    if (score >= 0.8) return 'success';
    if (score >= 0.6) return 'warning';
    return 'error';
  };

  const getScoreLabel = (score) => {
    if (score >= 0.8) return 'Excellent Match';
    if (score >= 0.6) return 'Good Match';
    return 'Fair Match';
  };

  return (
    <Box className="space-y-6">
      {/* Classification Results */}
      <Card className="card-shadow">
        <CardContent className="p-6">
          <Typography variant="h6" className="font-bold text-gray-800 mb-4 flex items-center">
            <Psychology className="mr-2 text-blue-600" />
            AI Analysis Results
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box className="text-center p-4 bg-blue-50 rounded-lg">
                <Typography variant="h4" className="font-bold text-blue-600">
                  {classification?.domain || 'General'}
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  Domain
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box className="text-center p-4 bg-orange-50 rounded-lg">
                <Typography variant="h4" className="font-bold text-orange-600">
                  {classification?.complexity_score?.toFixed(0) || '50'}
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  Complexity Score
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box className="text-center p-4 bg-green-50 rounded-lg">
                <Typography variant="h4" className="font-bold text-green-600">
                  {classification?.policy_relevance?.toFixed(0) || '30'}%
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  Policy Relevance
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {classification?.required_skills && (
            <Box className="mt-4">
              <Typography variant="body2" className="text-gray-600 mb-2">
                Required Skills:
              </Typography>
              <Box className="flex flex-wrap gap-2">
                {classification.required_skills.map((skill, index) => (
                  <Chip
                    key={index}
                    label={skill}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Advisor Matches */}
      <Card className="card-shadow">
        <CardContent className="p-6">
          <Typography variant="h6" className="font-bold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="mr-2 text-green-600" />
            Recommended Advisors
          </Typography>

          <Box className="space-y-4">
            {matches.map((match, index) => (
              <Paper
                key={match.advisor.id}
                className={`p-4 border-2 transition-all duration-200 ${
                  selectedAdvisorId === match.advisor.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <Box className="flex items-start justify-between">
                  <Box className="flex items-start space-x-4 flex-1">
                    <Avatar
                      className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600"
                    >
                      {match.advisor.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    
                    <Box className="flex-1">
                      <Box className="flex items-center space-x-2 mb-2">
                        <Typography variant="h6" className="font-bold text-gray-800">
                          {match.advisor.name}
                        </Typography>
                        {selectedAdvisorId === match.advisor.id && (
                          <CheckCircle className="text-blue-600" />
                        )}
                      </Box>
                      
                      <Box className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                        <Box className="flex items-center">
                          <Business className="mr-1" />
                          {match.advisor.department}
                        </Box>
                        <Box className="flex items-center">
                          <Person className="mr-1" />
                          {match.advisor.expertise_level}
                        </Box>
                        <Box className="flex items-center">
                          <Star className="mr-1 text-yellow-500" />
                          {match.advisor.average_rating.toFixed(1)} ({match.advisor.total_queries_handled} queries)
                        </Box>
                      </Box>

                      <Box className="mb-3">
                        <Box className="flex items-center justify-between mb-1">
                          <Typography variant="body2" className="text-gray-600">
                            Match Score
                          </Typography>
                          <Typography variant="body2" className="font-medium">
                            {(match.score * 100).toFixed(0)}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={match.score * 100}
                          color={getScoreColor(match.score)}
                          className="h-2 rounded-full"
                        />
                        <Typography variant="caption" className="text-gray-500">
                          {getScoreLabel(match.score)}
                        </Typography>
                      </Box>

                      <Typography variant="body2" className="text-gray-700 mb-3">
                        {match.match_reason}
                      </Typography>

                      <Box className="flex flex-wrap gap-1">
                        {match.advisor.skills.map((skill) => (
                          <Chip
                            key={skill.id}
                            label={skill.name}
                            size="small"
                            variant="outlined"
                            className="text-xs"
                          />
                        ))}
                      </Box>
                    </Box>
                  </Box>

                  <Box className="flex flex-col items-end space-y-2">
                    <Button
                      variant={selectedAdvisorId === match.advisor.id ? "contained" : "outlined"}
                      color="primary"
                      onClick={() => onSelectAdvisor(match.advisor.id)}
                      disabled={match.advisor.current_load >= 5}
                      className="min-w-[120px]"
                    >
                      {selectedAdvisorId === match.advisor.id ? 'Selected' : 'Select'}
                    </Button>
                    
                    <Chip
                      label={`${match.advisor.current_load}/5 load`}
                      size="small"
                      color={match.advisor.current_load >= 5 ? "error" : "default"}
                      variant="outlined"
                    />
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>

          {matches.length === 0 && (
            <Box className="text-center py-8">
              <Typography variant="body1" className="text-gray-500">
                No suitable advisors found. Please try adjusting your query or check back later.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdvisorSelection;
