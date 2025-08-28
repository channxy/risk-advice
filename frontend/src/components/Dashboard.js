import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  Avatar,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  TrendingUp,
  Psychology,
  People,
  Assignment,
  Star,
  Warning
} from '@mui/icons-material';

const Dashboard = ({ data, loading = false }) => {
  const [stats, setStats] = useState(null);
  const [skillHeatmap, setSkillHeatmap] = useState([]);
  const [complexityDistribution, setComplexityDistribution] = useState([]);
  const [advisorLoads, setAdvisorLoads] = useState([]);

  useEffect(() => {
    if (data) {
      setStats(data.stats);
      setSkillHeatmap(data.skill_heatmap);
      setComplexityDistribution(data.complexity_distribution);
      setAdvisorLoads(data.advisor_loads);
    }
  }, [data]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const getLoadColor = (load) => {
    if (load <= 2) return 'success';
    if (load <= 4) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box className="flex justify-center items-center h-64">
        <Typography>Loading dashboard data...</Typography>
      </Box>
    );
  }

  if (!stats) {
    return (
      <Alert severity="info">
        No dashboard data available. Submit some queries to see statistics.
      </Alert>
    );
  }

  return (
    <Box className="space-y-6">
      {/* Stats Cards */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="card-shadow">
            <CardContent className="text-center">
              <Box className="flex items-center justify-center mb-2">
                <Assignment className="text-blue-600 text-3xl" />
              </Box>
              <Typography variant="h4" className="font-bold text-gray-800">
                {stats.total_queries}
              </Typography>
              <Typography variant="body2" className="text-gray-600">
                Total Queries
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="card-shadow">
            <CardContent className="text-center">
              <Box className="flex items-center justify-center mb-2">
                <Warning className="text-orange-600 text-3xl" />
              </Box>
              <Typography variant="h4" className="font-bold text-gray-800">
                {stats.pending_queries}
              </Typography>
              <Typography variant="body2" className="text-gray-600">
                Pending Queries
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="card-shadow">
            <CardContent className="text-center">
              <Box className="flex items-center justify-center mb-2">
                <TrendingUp className="text-green-600 text-3xl" />
              </Box>
              <Typography variant="h4" className="font-bold text-gray-800">
                {stats.average_complexity.toFixed(0)}
              </Typography>
              <Typography variant="body2" className="text-gray-600">
                Avg Complexity
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="card-shadow">
            <CardContent className="text-center">
              <Box className="flex items-center justify-center mb-2">
                <Star className="text-yellow-600 text-3xl" />
              </Box>
              <Typography variant="h4" className="font-bold text-gray-800">
                {stats.average_rating.toFixed(1)}
              </Typography>
              <Typography variant="body2" className="text-gray-600">
                Avg Rating
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3}>
        {/* Complexity Distribution */}
        <Grid item xs={12} md={6}>
          <Card className="card-shadow">
            <CardContent>
              <Typography variant="h6" className="font-bold text-gray-800 mb-4">
                Query Complexity Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={complexityDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Advisor Loads */}
        <Grid item xs={12} md={6}>
          <Card className="card-shadow">
            <CardContent>
              <Typography variant="h6" className="font-bold text-gray-800 mb-4">
                Advisor Workload
              </Typography>
              <Box className="space-y-4">
                {advisorLoads.slice(0, 8).map((advisor, index) => (
                  <Box key={index}>
                    <Box className="flex items-center justify-between mb-1">
                      <Typography variant="body2" className="font-medium">
                        {advisor.advisor_name}
                      </Typography>
                      <Typography variant="body2" className="text-gray-600">
                        {advisor.current_load}/5
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(advisor.current_load / 5) * 100}
                      color={getLoadColor(advisor.current_load)}
                      className="h-2"
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Skill Heatmap */}
      <Card className="card-shadow">
        <CardContent>
          <Typography variant="h6" className="font-bold text-gray-800 mb-4">
            Advisor Skill Proficiency Heatmap
          </Typography>
          <Box className="overflow-x-auto">
            <Box className="min-w-max">
              <Grid container spacing={2}>
                {skillHeatmap.slice(0, 20).map((item, index) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                    <Paper className="p-3 border">
                      <Box className="flex items-center space-x-2 mb-2">
                        <Avatar className="w-8 h-8 text-xs">
                          {item.advisor_name.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                        <Typography variant="body2" className="font-medium truncate">
                          {item.advisor_name}
                        </Typography>
                      </Box>
                      <Typography variant="caption" className="text-gray-600 block mb-1">
                        {item.skill_name}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={item.proficiency * 100}
                        color={item.proficiency > 0.7 ? 'success' : item.proficiency > 0.4 ? 'warning' : 'error'}
                        className="h-2"
                      />
                      <Typography variant="caption" className="text-gray-500">
                        {(item.proficiency * 100).toFixed(0)}%
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card className="card-shadow">
            <CardContent>
              <Typography variant="h6" className="font-bold text-gray-800 mb-4">
                Query Status Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Completed', value: stats.completed_queries, color: '#10b981' },
                      { name: 'Pending', value: stats.pending_queries, color: '#f59e0b' },
                      { name: 'In Progress', value: stats.total_queries - stats.completed_queries - stats.pending_queries, color: '#3b82f6' }
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {[
                      { name: 'Completed', value: stats.completed_queries, color: '#10b981' },
                      { name: 'Pending', value: stats.pending_queries, color: '#f59e0b' },
                      { name: 'In Progress', value: stats.total_queries - stats.completed_queries - stats.pending_queries, color: '#3b82f6' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card className="card-shadow">
            <CardContent>
              <Typography variant="h6" className="font-bold text-gray-800 mb-4">
                Top Performing Advisors
              </Typography>
              <Box className="space-y-3">
                {advisorLoads
                  .sort((a, b) => b.average_rating - a.average_rating)
                  .slice(0, 5)
                  .map((advisor, index) => (
                    <Box key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <Box className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8 text-xs">
                          {advisor.advisor_name.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" className="font-medium">
                            {advisor.advisor_name}
                          </Typography>
                          <Typography variant="caption" className="text-gray-600">
                            {advisor.current_load} active queries
                          </Typography>
                        </Box>
                      </Box>
                      <Box className="flex items-center space-x-1">
                        <Star className="text-yellow-500 text-sm" />
                        <Typography variant="body2" className="font-medium">
                          {advisor.average_rating.toFixed(1)}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
