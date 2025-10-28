import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Button,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  Chip,
  Paper,
  Grid,
  CircularProgress,
  Snackbar,
  Alert,
  keyframes,
  styled,
  Fade
} from '@mui/material';
import { CloudUpload, Cancel, CheckCircle, ArrowForward } from '@mui/icons-material';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: '#c8e6c9',
      borderRadius: '12px',
      borderWidth: '2px',
    },
    '&:hover fieldset': {
      borderColor: '#81c784',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#4caf50',
      boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.2)',
    },
  },
  marginBottom: '24px',
  '& .MuiInputLabel-root': {
    fontSize: '1.1rem',
    color: '#689f38',
    '&.Mui-focused': {
      color: '#4caf50',
      fontWeight: 500,
    },
  },
  '& .MuiInputBase-input': {
    fontSize: '1.1rem',
    padding: '16px 14px',
  },
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: '#c8e6c9',
      borderRadius: '12px',
      borderWidth: '2px',
    },
    '&:hover fieldset': {
      borderColor: '#81c784',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#4caf50',
      boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.2)',
    },
  },
  marginBottom: '24px',
  '& .MuiSelect-select': {
    padding: '16px 14px',
    fontSize: '1.1rem',
    height: 'auto',
    minHeight: '56px',
    display: 'flex',
    alignItems: 'center',
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  backgroundColor: '#4caf50',
  color: 'white',
  textTransform: 'none',
  padding: '14px 28px',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '1.1rem',
  transition: 'all 0.3s ease',
  marginTop: '16px',
  '&:hover': {
    backgroundColor: '#388e3c',
    animation: `${pulse} 2s infinite`,
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
    transform: 'translateY(-2px)',
  },
  '&:disabled': {
    backgroundColor: '#a5d6a7',
  },
  '& .MuiButton-startIcon': {
    transition: 'transform 0.3s ease',
  },
  '&:hover .MuiButton-startIcon': {
    transform: 'translateX(5px)',
  },
}));

const UploadButton = styled(Button)(({ theme }) => ({
  borderColor: '#4caf50',
  borderWidth: '2px',
  color: '#4caf50',
  textTransform: 'none',
  padding: '12px 24px',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '1rem',
  transition: 'all 0.3s ease',
  marginBottom: '16px',
  '&:hover': {
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
    borderColor: '#388e3c',
    boxShadow: '0 2px 8px rgba(76, 175, 80, 0.2)',
    borderWidth: '2px',
    transform: 'translateY(-2px)',
  },
}));

const FileChip = styled(Chip)(({ theme }) => ({
  backgroundColor: '#e8f5e9',
  color: '#2e7d32',
  borderRadius: '8px',
  fontSize: '0.95rem',
  padding: '8px 12px',
  height: 'auto',
  marginRight: '8px',
  marginBottom: '8px',
  '& .MuiChip-label': {
    padding: '4px 0',
  },
  '& .MuiChip-deleteIcon': {
    color: '#81c784',
    fontSize: '1.2rem',
    '&:hover': {
      color: '#e53935',
    },
  },
}));

const ComplaintAdd = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [files, setFiles] = useState([]);
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/departments');
        setDepartments(response.data);
      } catch (error) {
        console.error('Error fetching departments:', error);
        setSubmitError('Unable to load departments');
      }
    };
    fetchDepartments();
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter((file) => {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
  
      if (!isImage && !isVideo) {
        setSubmitError('Please select only image or video files');
        return false;
      }
  
      if (isImage && file.size > 10 * 1024 * 1024) {
        setSubmitError('Image size should be less than 10MB');
        return false;
      }
  
      if (isVideo && file.size > 100 * 1024 * 1024) {
        setSubmitError('Video size should be less than 100MB');
        return false;
      }
  
      return true;
    });
  
    if (validFiles.length + files.length > 5) {
      setSubmitError('Maximum 5 files allowed');
      return;
    }
  
    if (validFiles.length > 0) {
      setFiles([...files, ...validFiles]);
      setSubmitError('');
    }
  };

  const removeFile = (index) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!title || !description || !department) {
    setSubmitError('Please fill all required fields');
    return;
  }

  setIsSubmitting(true);
  setSubmitError('');

  try {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('department', department);
    if (location) formData.append('location', location);

    // ✅ Append the `createdBy` user ID (from token/localStorage)
    const userId = localStorage.getItem('userId'); // or decode from JWT if needed
    formData.append('createdBy', userId); // This is what your backend expects
console.log(userId);
    files.forEach((file) => formData.append('media', file));

    const response = await axios.post('http://localhost:8000/api/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${localStorage.getItem('token')}`
      },
    });

    if (response.status === 201) {
      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/user/complaintview');
      }, 2000);
    }
  } catch (error) {
    console.error('Submit error:', error);
    let message = 'Failed to submit complaint. Please try again.';
    if (error.response) {
      message = error.response.data?.message || error.response.data?.error || message;
    } else if (error.request) {
      message = 'No response from server. Please check your connection.';
    } else {
      message = error.message || message;
    }
    setSubmitError(message);
  } finally {
    setIsSubmitting(false);
  }
};


  const handleCloseSnackbar = () => {
    setSubmitError('');
    setSubmitSuccess(false);
  };

  return (
    <Box
      sx={{
        maxWidth: '800px',
        mx: 'auto',
        p: { xs: 2, md: 4 },
        animation: `${fadeIn} 0.6s ease-out`,
      }}
    >
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          color: '#2e7d32',
          mb: 4,
          fontWeight: 700,
          fontSize: { xs: '1.75rem', sm: '2rem' },
        }}
      >
        Submit New Complaint
      </Typography>

      <Paper
        elevation={3}
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: '16px',
          borderLeft: '6px solid #4caf50',
        }}
      >
        <form onSubmit={handleSubmit}>
          {/* Complaint Title */}
          <Fade in timeout={600}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#2e7d32', fontWeight: 600 }}>
                Complaint Title *
              </Typography>
              <StyledTextField
                fullWidth
                placeholder="Enter a descriptive title for your complaint"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                variant="outlined"
              />
            </Box>
          </Fade>

          {/* Department */}
          <Fade in timeout={800}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#2e7d32', fontWeight: 600 }}>
                Department *
              </Typography>
              <FormControl fullWidth required>
                <StyledSelect
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  displayEmpty
                  renderValue={(selected) => selected || <em style={{ color: '#9e9e9e' }}>Select a department</em>}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept._id} value={dept.name}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </StyledSelect>
              </FormControl>
            </Box>
          </Fade>

          {/* Location */}
          <Fade in timeout={1000}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#2e7d32', fontWeight: 600 }}>
                Location (Optional)
              </Typography>
              <StyledTextField
                fullWidth
                placeholder="e.g. Near Main Road, Building A, Room 101"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                variant="outlined"
              />
            </Box>
          </Fade>

          {/* Description */}
          <Fade in timeout={1200}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#2e7d32', fontWeight: 600 }}>
                Description *
              </Typography>
              <StyledTextField
                fullWidth
                placeholder="Provide detailed information about your complaint"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                multiline
                rows={6}
                variant="outlined"
              />
            </Box>
          </Fade>

          {/* File Upload */}
          <Fade in timeout={1400}>
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: '#2e7d32', fontWeight: 600 }}>
                Attachments (Optional)
              </Typography>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*,video/*"
                style={{ display: 'none' }}
              />
              <UploadButton
                variant="outlined"
                startIcon={<CloudUpload />}
                onClick={() => fileInputRef.current.click()}
              >
                Upload Images/Videos (Max 5)
              </UploadButton>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                {files.length > 0
                  ? `${files.length} file(s) selected (Max 10MB each)`
                  : 'No files selected yet'}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                {files.map((file, index) => (
                  <FileChip
                    key={index}
                    label={file.name.length > 20 ? `${file.name.substring(0, 20)}...` : file.name}
                    onDelete={() => removeFile(index)}
                    deleteIcon={<Cancel />}
                  />
                ))}
              </Box>
            </Box>
          </Fade>

          {/* Submit Button */}
          <Fade in timeout={1600}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <StyledButton
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    <CheckCircle />
                  )
                }
                endIcon={!isSubmitting && <ArrowForward />}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
              </StyledButton>
            </Box>
          </Fade>
        </form>
      </Paper>

      {/* Success Snackbar */}
      <Snackbar
        open={submitSuccess}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          onClose={handleCloseSnackbar}
          sx={{ width: '100%' }}
        >
          Complaint submitted successfully! Redirecting...
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!submitError}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity="error"
          onClose={handleCloseSnackbar}
          sx={{ width: '100%' }}
        >
          {submitError}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ComplaintAdd;