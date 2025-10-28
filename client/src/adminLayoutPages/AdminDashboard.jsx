import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box, Typography, TextField, Button, List, ListItem, ListItemText,
  IconButton, Paper, Divider, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress, Snackbar, Alert, useMediaQuery, useTheme
} from '@mui/material';
import { Delete, PersonAdd } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:8000/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  
  const [departments, setDepartments] = useState([]);
  const [newDept, setNewDept] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [officerDialogOpen, setOfficerDialogOpen] = useState(false);
  const [officer, setOfficer] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [addingDept, setAddingDept] = useState(false);
  const [addingOfficer, setAddingOfficer] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Centralized auth header configuration
  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      handleAuthError();
      throw new Error('No authentication token found');
    }
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  const handleAuthError = () => {
    localStorage.removeItem('token');
    navigate('/login');
    setError('Session expired. Please log in again.');
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: depts } = await axios.get(`${API_BASE_URL}/departments`, getAuthConfig());

      const results = await Promise.all(depts.map(async (d) => {
        try {
          const { data: officers } = await axios.get(
            `${API_BASE_URL}/departments/${d._id}/officers`,
            getAuthConfig()
          );
          return { ...d, officers };
        } catch (err) {
          console.error(`Error fetching officers for department ${d._id}:`, err);
          return { ...d, officers: [] };
        }
      }));

      setDepartments(results);
    } catch (err) {
      console.error('Fetch error:', err);
      if (err.response?.status === 401) {
        handleAuthError();
      } else {
        setError(err.response?.data?.error || 'Failed to fetch data');
      }
    } finally {
      setLoading(false);
    }
  };

  const addDepartment = async () => {
    if (!newDept.trim()) {
      setError('Please enter a department name');
      return;
    }
    setAddingDept(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/departments`,
        { name: newDept },
        getAuthConfig()
      );
      setDepartments(prev => [...prev, { ...data, officers: [] }]);
      setNewDept('');
      setSuccess('Department added successfully');
    } catch (err) {
      handleApiError(err, 'Error adding department');
    } finally {
      setAddingDept(false);
    }
  };

  const deleteDepartment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department and all its officers?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/departments/${id}`, getAuthConfig());
      setDepartments(prev => prev.filter(d => d._id !== id));
      setSuccess('Department deleted successfully');
    } catch (err) {
      handleApiError(err, 'Error deleting department');
    }
  };

  const openOfficerDialog = (deptId) => {
    setSelectedDeptId(deptId);
    setOfficer({ name: '', email: '', password: '' });
    setOfficerDialogOpen(true);
  };

  const addOfficer = async () => {
    if (!officer.name || !officer.email || !officer.password) {
      setError('Please fill all fields');
      return;
    }
    if (officer.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setAddingOfficer(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/departments/${selectedDeptId}/officers`,
        officer,
        getAuthConfig()
      );
      setDepartments(prev => prev.map(d =>
        d._id === selectedDeptId ? { ...d, officers: [...d.officers, data.officerUser] } : d
      ));
      setOfficerDialogOpen(false);
      setSuccess('Officer added successfully');
    } catch (err) {
      handleApiError(err, 'Error adding officer');
    } finally {
      setAddingOfficer(false);
    }
  };

  const removeOfficer = async (deptId, offId) => {
    if (!window.confirm('Are you sure you want to remove this officer?')) return;
    try {
      await axios.delete(
        `${API_BASE_URL}/departments/${deptId}/officers/${offId}`,
        getAuthConfig()
      );
      setDepartments(prev => prev.map(d =>
        d._id === deptId
          ? { ...d, officers: d.officers.filter(o => o._id !== offId) }
          : d
      ));
      setSuccess('Officer removed successfully');
    } catch (err) {
      handleApiError(err, 'Error removing officer');
    }
  };

  const handleApiError = (err, defaultMessage) => {
    console.error(err);
    if (err.response?.status === 401) {
      handleAuthError();
    } else {
      setError(err.response?.data?.error || defaultMessage);
    }
  };

  const handleCloseError = () => {
    setError(null);
  };

  const handleCloseSuccess = () => {
    setSuccess(null);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  const cardVariants = {
    hover: {
      y: -5,
      boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
      transition: { duration: 0.3 }
    },
    tap: {
      scale: 0.98,
      transition: { duration: 0.2 }
    }
  };

  return (
    <Box sx={{
      maxWidth: 1200,
      mx: 'auto',
      p: isMobile ? 1 : isTablet ? 2 : 4,
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #f5faf7, #ffffff)'
    }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" gutterBottom sx={{
          fontWeight: 700,
          color: '#2e7d32',
          mb: 4,
          textAlign: { xs: 'center', md: 'left' },
          fontSize: isMobile ? '1.8rem' : '2.125rem'
        }}>
          Admin Dashboard
        </Typography>
      </motion.div>

      {/* Notifications */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Alert 
            onClose={handleCloseError} 
            severity="error" 
            sx={{ 
              width: '100%',
              boxShadow: theme.shadows[4],
              fontWeight: 500,
              backgroundColor: '#ffebee',
              color: '#d32f2f'
            }}
          >
            {error}
          </Alert>
        </motion.div>
      </Snackbar>
      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Alert 
            onClose={handleCloseSuccess} 
            severity="success" 
            sx={{ 
              width: '100%',
              boxShadow: theme.shadows[4],
              fontWeight: 500,
              backgroundColor: '#e8f5e9',
              color: '#2e7d32'
            }}
          >
            {success}
          </Alert>
        </motion.div>
      </Snackbar>

      {/* Add Department Section */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <Paper 
          elevation={3} 
          sx={{ 
            p: isMobile ? 2 : 3, 
            mb: 4,
            borderRadius: 2,
            backgroundColor: '#ffffff',
            border: '1px solid #e0e0e0'
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ 
            fontWeight: 600, 
            color: '#2e7d32',
            fontSize: isMobile ? '1.1rem' : '1.25rem'
          }}>
            Add New Department
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            gap: 2,
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' }
          }}>
            <TextField
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              label="Department Name"
              value={newDept}
              onChange={e => setNewDept(e.target.value)}
              disabled={addingDept}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1,
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2e7d32',
                  },
                }
              }}
            />
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="contained"
                onClick={addDepartment}
                disabled={addingDept || !newDept.trim()}
                size={isMobile ? 'small' : 'medium'}
                sx={{ 
                  minWidth: isMobile ? '100%' : 150,
                  fontWeight: 500,
                  borderRadius: 1,
                  py: isMobile ? 0.8 : 1.5,
                  backgroundColor: '#2e7d32',
                  '&:hover': {
                    backgroundColor: '#1b5e20',
                  }
                }}
              >
                {addingDept ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Add Department'}
              </Button>
            </motion.div>
          </Box>
        </Paper>
      </motion.div>

      {/* Departments List */}
      {loading ? (
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          mt: 4,
          minHeight: 200,
          alignItems: 'center'
        }}>
          <CircularProgress sx={{ color: '#2e7d32' }} />
        </Box>
      ) : departments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Typography variant="body1" sx={{ 
            textAlign: 'center', 
            mt: 4,
            p: 4,
            backgroundColor: '#e8f5e9',
            borderRadius: 2,
            color: '#2e7d32'
          }}>
            No departments found. Add your first department above.
          </Typography>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ width: '100%' }}
        >
          {departments.map((dept) => (
            <motion.div
              key={dept._id}
              variants={itemVariants}
              whileHover="hover"
              whileTap="tap"
              layout
            >
              <Paper 
                elevation={2} 
                component={motion.div}
                variants={cardVariants}
                sx={{ 
                  p: isMobile ? 1.5 : 2.5, 
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: '#ffffff',
                  borderLeft: '4px solid transparent',
                  '&:hover': {
                    borderLeft: '4px solid #2e7d32'
                  }
                }}
              >
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 1
                }}>
                  <Typography variant="h6" sx={{ 
                    fontWeight: 600,
                    color: '#2e7d32',
                    fontSize: isMobile ? '1rem' : '1.1rem'
                  }}>
                    {dept.name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                      <IconButton 
                        onClick={() => openOfficerDialog(dept._id)}
                        color="primary"
                        title="Add Officer"
                        size={isMobile ? 'small' : 'medium'}
                        sx={{
                          backgroundColor: '#e8f5e9',
                          '&:hover': {
                            backgroundColor: '#c8e6c9',
                          }
                        }}
                      >
                        <PersonAdd fontSize={isMobile ? 'small' : 'medium'} sx={{ color: '#2e7d32' }} />
                      </IconButton>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                      <IconButton 
                        onClick={() => deleteDepartment(dept._id)}
                        color="error"
                        title="Delete Department"
                        size={isMobile ? 'small' : 'medium'}
                        sx={{
                          backgroundColor: '#ffebee',
                          '&:hover': {
                            backgroundColor: '#ffcdd2',
                          }
                        }}
                      >
                        <Delete fontSize={isMobile ? 'small' : 'medium'} sx={{ color: '#d32f2f' }} />
                      </IconButton>
                    </motion.div>
                  </Box>
                </Box>

                <Divider sx={{ 
                  my: 1.5,
                  backgroundColor: '#e0e0e0',
                }} />
                
                <Typography variant="subtitle1" gutterBottom sx={{ 
                  fontWeight: 500,
                  color: '#2e7d32',
                  mt: 0.5,
                  fontSize: isMobile ? '0.9rem' : '1rem'
                }}>
                  Officers
                </Typography>
                {dept.officers.length === 0 ? (
                  <Typography variant="body2" sx={{ 
                    ml: 1,
                    color: '#9e9e9e',
                    fontStyle: 'italic',
                    fontSize: isMobile ? '0.8rem' : '0.875rem'
                  }}>
                    No officers assigned to this department
                  </Typography>
                ) : (
                  <List dense sx={{ 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 1,
                    p: 0
                  }}>
                    <AnimatePresence>
                      {dept.officers.map(off => (
                        <motion.div
                          key={off._id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ListItem
                            secondaryAction={
                              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                <IconButton 
                                  onClick={() => removeOfficer(dept._id, off._id)}
                                  edge="end"
                                  color="error"
                                  title="Remove Officer"
                                  size={isMobile ? 'small' : 'medium'}
                                  sx={{
                                    backgroundColor: '#ffebee',
                                    '&:hover': {
                                      backgroundColor: '#ffcdd2',
                                    }
                                  }}
                                >
                                  <Delete fontSize={isMobile ? 'small' : 'medium'} sx={{ color: '#d32f2f' }} />
                                </IconButton>
                              </motion.div>
                            }
                            sx={{
                              borderRadius: 1,
                              '&:hover': {
                                backgroundColor: '#e8f5e9',
                              }
                            }}
                          >
                            <ListItemText 
                              primary={off.name} 
                              secondary={off.email}
                              primaryTypographyProps={{ 
                                fontWeight: 500,
                                fontSize: isMobile ? '0.9rem' : '0.95rem',
                                color: '#2e7d32'
                              }}
                              secondaryTypographyProps={{ 
                                color: '#616161',
                                fontSize: isMobile ? '0.8rem' : '0.875rem'
                              }}
                            />
                          </ListItem>
                          <Divider variant="inset" component="li" sx={{ backgroundColor: '#e0e0e0' }} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </List>
                )}
              </Paper>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add Officer Dialog */}
      <Dialog 
        open={officerDialogOpen} 
        onClose={() => setOfficerDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          component: motion.div,
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          sx: {
            borderRadius: 2,
            p: isMobile ? 1 : 2,
            backgroundColor: '#ffffff'
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 600,
          pb: 1,
          fontSize: isMobile ? '1.1rem' : '1.25rem',
          color: '#2e7d32'
        }}>
          Add New Officer
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <TextField
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              label="Full Name"
              value={officer.name}
              onChange={e => setOfficer({ ...officer, name: e.target.value })}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1,
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2e7d32',
                  },
                }
              }}
            />
            <TextField
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              label="Email"
              type="email"
              value={officer.email}
              onChange={e => setOfficer({ ...officer, email: e.target.value })}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1,
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2e7d32',
                  },
                }
              }}
            />
            <TextField
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              label="Password"
              type="password"
              value={officer.password}
              onChange={e => setOfficer({ ...officer, password: e.target.value })}
              margin="normal"
              required
              helperText="Password must be at least 6 characters"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1,
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2e7d32',
                  },
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: isMobile ? 1 : 3, pb: isMobile ? 1 : 2 }}>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button 
              onClick={() => setOfficerDialogOpen(false)}
              color="secondary"
              size={isMobile ? 'small' : 'medium'}
              sx={{
                fontWeight: 500,
                borderRadius: 1,
                px: 2,
                color: '#616161',
                '&:hover': {
                  backgroundColor: '#f5f5f5',
                }
              }}
            >
              Cancel
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="contained"
              onClick={addOfficer}
              disabled={addingOfficer || !officer.name || !officer.email || !officer.password}
              size={isMobile ? 'small' : 'medium'}
              sx={{
                fontWeight: 500,
                borderRadius: 1,
                px: 2,
                backgroundColor: '#2e7d32',
                '&:hover': {
                  backgroundColor: '#1b5e20',
                }
              }}
            >
              {addingOfficer ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Add Officer'}
            </Button>
          </motion.div>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;