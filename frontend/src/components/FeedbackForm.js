import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Rating,
  TextField,
  FormControlLabel,
  Checkbox,
  Alert,
  Paper,
  Divider
} from '@mui/material';
import {
  Star,
  ThumbUp,
  ThumbDown,
  Send,
  CheckCircle
} from '@mui/icons-material';

const FeedbackForm = ({ query, advisor, onSubmit, loading = false, submitted = false }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [helpful, setHelpful] = useState(null);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newErrors = {};
    if (rating === 0) {
      newErrors.rating = 'Please provide a rating';
    }
    if (helpful === null) {
      newErrors.helpful = 'Please indicate if the response was helpful';
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      onSubmit({
        query_id: query.id,
        advisor_id: advisor.id,
        rating,
        comment,
        helpful
      });
    }
  };

  if (submitted) {
    return (
      <Card className="card-shadow">
        <CardContent className="text-center p-8">
          <CheckCircle className="text-green-600 text-6xl mb-4" />
          <Typography variant="h5" className="font-bold text-gray-800 mb-2">
            Thank You!
          </Typography>
          <Typography variant="body1" className="text-gray-600">
            Your feedback has been submitted successfully. It will help us improve our service.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-shadow">
      <CardContent className="p-6">
        <Typography variant="h5" className="font-bold text-gray-800 mb-6">
          Rate Your Experience
        </Typography>

        {/* Query and Advisor Info */}
        <Paper className="p-4 bg-gray-50 mb-6">
          <Typography variant="h6" className="font-medium text-gray-800 mb-2">
            {query.title}
          </Typography>
          <Typography variant="body2" className="text-gray-600 mb-3">
            {query.content}
          </Typography>
          <Divider className="my-3" />
          <Typography variant="body2" className="text-gray-600">
            <strong>Advisor:</strong> {advisor.name} ({advisor.department})
          </Typography>
        </Paper>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating */}
          <Box>
            <Typography variant="h6" className="font-medium text-gray-800 mb-3">
              Overall Rating
            </Typography>
            <Box className="flex items-center space-x-2">
              <Rating
                name="rating"
                value={rating}
                onChange={(event, newValue) => {
                  setRating(newValue);
                  if (errors.rating) {
                    setErrors(prev => ({ ...prev, rating: '' }));
                  }
                }}
                size="large"
                icon={<Star className="text-yellow-500" />}
              />
              <Typography variant="body1" className="text-gray-600">
                {rating > 0 && `${rating} out of 5 stars`}
              </Typography>
            </Box>
            {errors.rating && (
              <Typography variant="caption" className="text-red-600">
                {errors.rating}
              </Typography>
            )}
          </Box>

          {/* Helpful Checkbox */}
          <Box>
            <Typography variant="h6" className="font-medium text-gray-800 mb-3">
              Was this response helpful?
            </Typography>
            <Box className="flex space-x-4">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={helpful === true}
                    onChange={(e) => {
                      setHelpful(e.target.checked ? true : null);
                      if (errors.helpful) {
                        setErrors(prev => ({ ...prev, helpful: '' }));
                      }
                    }}
                    icon={<ThumbUp className="text-gray-400" />}
                    checkedIcon={<ThumbUp className="text-green-600" />}
                  />
                }
                label="Yes, very helpful"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={helpful === false}
                    onChange={(e) => {
                      setHelpful(e.target.checked ? false : null);
                      if (errors.helpful) {
                        setErrors(prev => ({ ...prev, helpful: '' }));
                      }
                    }}
                    icon={<ThumbDown className="text-gray-400" />}
                    checkedIcon={<ThumbDown className="text-red-600" />}
                  />
                }
                label="No, not helpful"
              />
            </Box>
            {errors.helpful && (
              <Typography variant="caption" className="text-red-600">
                {errors.helpful}
              </Typography>
            )}
          </Box>

          {/* Comment */}
          <Box>
            <Typography variant="h6" className="font-medium text-gray-800 mb-3">
              Additional Comments (Optional)
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about the response quality, advisor expertise, or any suggestions for improvement..."
              helperText="Your feedback helps us improve our advisor matching and response quality."
            />
          </Box>

          {/* Submit Button */}
          <Box className="flex justify-end">
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? null : <Send />}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </Box>
        </form>

        {/* Tips */}
        <Paper className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-400">
          <Typography variant="body2" className="text-blue-800">
            <strong>💡 Feedback Tips:</strong> Consider rating based on response accuracy, 
            clarity, completeness, and how well it addressed your specific needs.
          </Typography>
        </Paper>
      </CardContent>
    </Card>
  );
};

export default FeedbackForm;
