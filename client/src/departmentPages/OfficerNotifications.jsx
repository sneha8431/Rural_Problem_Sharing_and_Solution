import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Typography,
  Container,
  CircularProgress,
  Alert,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Badge,
  IconButton,
  Tooltip,
  Chip,
  Paper
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  Refresh as RefreshIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { formatDistanceToNow } from 'date-fns';

const OfficerNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const theme = useTheme();

  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    setLoading(true);
    setError('');

    try {
      const response = await axios.get('http://localhost:8000/api/notifications/mydepartment', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.notifications.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setError(error.response?.data?.message || 'Failed to fetch notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'error':
        return <ErrorIcon color="error" />;
      case 'success':
        return <CheckCircleIcon color="success" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return theme.palette.error.main;
      case 'medium':
        return theme.palette.warning.main;
      case 'low':
        return theme.palette.success.main;
      default:
        return theme.palette.info.main;
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Badge badgeContent={unreadCount} color="error" overlap="circular" sx={{ mr: 2 }}>
              {unreadCount > 0 ? (
                <NotificationsActiveIcon color="primary" sx={{ fontSize: 40 }} />
              ) : (
                <NotificationsIcon color="primary" sx={{ fontSize: 40 }} />
              )}
            </Badge>
            <Typography variant="h4" component="h1">
              Department Notifications
            </Typography>
          </Box>
          
          <Box>
            <Tooltip title="Refresh notifications">
              <IconButton onClick={fetchNotifications} color="primary" sx={{ mr: 1 }}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress size={60} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        ) : notifications.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            py: 6,
            textAlign: 'center'
          }}>
            <NotificationsIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No notifications for your department
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              You'll see important updates here when they become available.
            </Typography>
          </Box>
        ) : (
          <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
            {notifications.map((note, index) => (
              <React.Fragment key={note._id}>
                <ListItem 
                  alignItems="flex-start" 
                  sx={{
                    backgroundColor: note.read ? 'background.default' : 'action.selected',
                    borderRadius: 1,
                    mb: 1,
                    transition: 'background-color 0.2s ease',
                    '&:hover': {
                      backgroundColor: note.read ? 'action.hover' : 'action.selected'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'transparent' }}>
                      {getNotificationIcon(note.type)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                          component="span"
                          variant="subtitle1"
                          color="text.primary"
                          sx={{ fontWeight: note.read ? 'normal' : 'bold', mr: 1 }}
                        >
                          {note.title}
                        </Typography>
                        {note.priority && (
                          <Chip 
                            label={note.priority} 
                            size="small"
                            sx={{ 
                              ml: 1,
                              backgroundColor: getPriorityColor(note.priority),
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.primary"
                          sx={{ display: 'block', mb: 0.5 }}
                        >
                          {note.message}
                        </Typography>
                        <Box sx={{ display: 'flex', mt: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mr: 2 }}
                          >
                            {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                          </Typography>
                          {/* <Typography variant="caption" color="text.secondary">
                            Department: {note.department.name}
                          </Typography> */}
                        </Box>
                      </>
                    }
                  />
                </ListItem>
                {index < notifications.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  );
};

export default OfficerNotifications;