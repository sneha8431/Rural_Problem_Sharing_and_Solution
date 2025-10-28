import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Snackbar,
    Alert,
    FormControl,
    MenuItem,
    keyframes,
    styled,
    Select,
    Button
} from '@mui/material';
import { CheckCircle, ArrowForward } from '@mui/icons-material';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const StyledTextField = styled(TextField)({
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
});

const StyledSelect = styled(Select)({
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
    },
});

const StyledButton = styled(Button)({
    backgroundColor: '#4caf50',
    color: 'white',
    textTransform: 'none',
    padding: '14px 28px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '1.1rem',
    '&:hover': {
        backgroundColor: '#388e3c',
    },
});

const AdminCreateNotification = () => {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [department, setDepartment] = useState('');
    const [departments, setDepartments] = useState([]);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const res = await axios.get('http://localhost:8000/api/departments');
                setDepartments(res.data);
            } catch (err) {
                console.error('Failed to fetch departments', err);
                setError('Failed to load departments');
            }
        };
        fetchDepartments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');

            await axios.post(
                'http://localhost:8000/api/notifications/create',
                { title, message, department },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            console.log('Notification sent successfully');
            setSuccess(true);
            setTitle('');
            setMessage('');
            setDepartment('');
        } catch (err) {
            console.error(err);
            setError('Failed to send notification');
        }
    };

    const handleCloseSnackbar = () => {
        setSuccess(false);
        setError('');
    };

    return (
        <Box sx={{ maxWidth: '700px', mx: 'auto', p: 4, animation: `${fadeIn} 0.6s ease-out` }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
                Create Notification
            </Typography>

            <Paper sx={{ p: 4, borderRadius: '16px', borderLeft: '6px solid #4caf50' }} elevation={3}>
                <form onSubmit={handleSubmit}>
                    <StyledTextField
                        fullWidth
                        label="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <StyledTextField
                        fullWidth
                        label="Message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        multiline
                        rows={5}
                        required
                    />

                    <FormControl fullWidth required>
                        <StyledSelect
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            displayEmpty
                            renderValue={(selected) =>
                                selected
                                    ? departments.find((dept) => dept._id === selected)?.name
                                    : <em style={{ color: '#9e9e9e' }}>Select Department</em>
                            }

                        >
                            {departments.map((dept) => (
                                <MenuItem key={dept._id} value={dept._id}>
                                    {dept.name}
                                </MenuItem>

                            ))}
                        </StyledSelect>
                    </FormControl>

                    <Box sx={{ textAlign: 'center', mt: 3 }}>
                        <StyledButton
                            type="submit"
                            variant="contained"
                            startIcon={<CheckCircle />}
                            endIcon={<ArrowForward />}
                        >
                            Send Notification
                        </StyledButton>
                    </Box>
                </form>
            </Paper>

            {/* Snackbars */}
            <Snackbar
                open={success}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert severity="success" onClose={handleCloseSnackbar}>
                    Notification sent successfully!
                </Alert>
            </Snackbar>

            <Snackbar
                open={!!error}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert severity="error" onClose={handleCloseSnackbar}>
                    {error}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AdminCreateNotification;
