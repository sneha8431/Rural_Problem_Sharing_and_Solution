import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Card, CardContent, CardMedia, Grid, CircularProgress, Chip,
  Box, Alert, Tooltip, Button, Avatar, TextField, IconButton, List, ListItem,
  ListItemText, ListItemAvatar, Snackbar, Divider, Badge, useMediaQuery, ThemeProvider,
  createTheme, alpha,
  Dialog,
  DialogContent
} from '@mui/material';
import {
  ElectricBolt as ElectricityIcon,
  WaterDrop as WaterIcon,
  CleaningServices as SanitationIcon,
  ReportProblem as OtherIcon,
  BrokenImage as BrokenImageIcon,
  LocationOn as LocationIcon,
  CalendarToday as DateIcon,
  Person as PersonIcon,
  ThumbUp as LikeIcon,
  Comment as CommentIcon,
  Send as SendIcon,
  Work as DepartmentIcon,
  AssignmentInd as OfficerIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  NavigateBefore as NavigateBeforeIcon,
  NavigateNext as NavigateNextIcon,
  Collections as CollectionsIcon
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';
import { useTheme } from '@mui/material/styles';

const ComplaintView = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [failedMedia, setFailedMedia] = useState({});
  const [newComments, setNewComments] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [visibleComments, setVisibleComments] = useState({});
  const [expandedComplaints, setExpandedComplaints] = useState({});
  const [previewMedia, setPreviewMedia] = useState(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);



  const API_BASE_URL = 'http://localhost:8000/api';

  // Custom theme for cards
  const cardTheme = createTheme({
    palette: {
      primary: {
        main: '#4a6baf',
      },
      secondary: {
        main: '#f48fb1',
      },
      background: {
        paper: '#ffffff',
        default: '#f5f7fa',
      },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            '&:hover': {
              transform: 'translateY(-5px)',
              boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: 500,
            transition: 'all 0.2s',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
    },
  });

  const fetchComments = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/comments/${complaintId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return data.comments || [];
    } catch (err) {
      console.error('Error fetching comments:', err);
      return [];
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const processedComplaints = await Promise.all(data.data.map(async complaint => ({
        ...complaint,
        createdBy: complaint.createdBy || { name: 'Unknown User' },
        department: complaint.department || { name: 'Unknown Department' },
        assignedOfficer: complaint.assignedOfficer || { name: 'Unassigned' },
        likes: Array.isArray(complaint.likes) ? complaint.likes : [],
        comments: visibleComments[complaint._id] ? await fetchComments(complaint._id) : [],
        likeCount: complaint.likeCount || 0,
        commentCount: complaint.commentCount || 0,
        likedByUser: complaint.likedByUser || false
      })));

      setComplaints(processedComplaints);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.response?.data?.error || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  const toggleComments = async (complaintId) => {
    if (!visibleComments[complaintId]) {
      const comments = await fetchComments(complaintId);
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? { ...c, comments } : c
      ));
    }
    setVisibleComments(prev => ({ ...prev, [complaintId]: !prev[complaintId] }));
  };

  const toggleExpandComplaint = (complaintId) => {
    setExpandedComplaints(prev => ({
      ...prev,
      [complaintId]: !prev[complaintId]
    }));
  };

  const handleCommentSubmit = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const commentText = newComments[complaintId]?.trim();
      if (!commentText) return;

      await axios.post(`${API_BASE_URL}/comments/${complaintId}`,
        { content: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedComments = await fetchComments(complaintId);
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? { ...c, comments: updatedComments, commentCount: updatedComments.length } : c
      ));
      setNewComments(prev => ({ ...prev, [complaintId]: '' }));
      setSnackbar({ open: true, message: 'Comment added!', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to add comment', severity: 'error' });
    }
  };

  const handleLike = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(
        `${API_BASE_URL}/complaints/${complaintId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? {
          ...c,
          likes: data.likes || [],
          likeCount: data.likeCount || c.likeCount,
          likedByUser: data.likedByUser
        } : c
      ));
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const renderSingleMedia = (media, complaintId) => {
    if (!media?._id) return null;

    const mediaId = media._id.toString();

    if (failedMedia[mediaId]) {
      return (
        <Box sx={{
          aspectRatio: '16 / 9',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.palette.grey[100],
          borderRadius: 1,
          color: theme.palette.grey[500]
        }}>
          <BrokenImageIcon sx={{ fontSize: 40 }} />
          <Typography variant="body2" sx={{ ml: 1 }}>Failed to load</Typography>
        </Box>
      );
    }

    const normalizedPath = media.path?.replace(/\\/g, '/');
    const url = media.url || `${API_BASE_URL}/${normalizedPath}`;

    const commonMediaStyle = {
      aspectRatio: '16 / 9',
      width: '100%',
      borderRadius: 1,
      objectFit: 'cover',
      cursor: 'pointer',
      transition: 'transform 0.3s',
      '&:hover': {
        transform: 'scale(1.02)'
      }
    };

    const handlePreview = () => {
      setPreviewMedia(media);
      setCurrentMediaIndex(0);
    };

    if (media.mimetype?.startsWith('image/')) {
      return (
        <div style={{
          height: "150px",
          width: "100%",
          borderRadius: "10px",
          overflow: "hidden",
          border: "4px solid #1460A2",
          cursor: "pointer",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}>
          <CardMedia
            component="img"
            image={url}
            alt="Complaint image"
            sx={commonMediaStyle}
            onClick={handlePreview}
            onError={() => setFailedMedia(prev => ({ ...prev, [mediaId]: true }))}
          />
        </div>
      );
    }

    if (media.mimetype?.startsWith('video/')) {
      return (
        <div style={{
          height: "150px",
          width: "100%",
          borderRadius: "10px",
          overflow: "hidden",
          border: "4px solid #1460A2",
          cursor: "pointer",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}>
          <Box
            component="video"
            controls
            src={url}
            alt="Complaint video"
            sx={commonMediaStyle}
            onClick={handlePreview}
            onError={() => setFailedMedia(prev => ({ ...prev, [mediaId]: true }))}
          />
        </div>
      );
    }

    return null;
  };

  const handleNextMedia = (complaint) => {
    setCurrentMediaIndex((prevIndex) =>
      (prevIndex + 1) % complaint.media.length
    );
    setPreviewMedia(complaint.media[(currentMediaIndex + 1) % complaint.media.length]);
  };

  const handlePrevMedia = (complaint) => {
    setCurrentMediaIndex((prevIndex) =>
      (prevIndex - 1 + complaint.media.length) % complaint.media.length
    );
    setPreviewMedia(complaint.media[(currentMediaIndex - 1 + complaint.media.length) % complaint.media.length]);
  };

  const getDepartmentIcon = (name) => {
    switch (name?.toLowerCase()) {
      case 'electricity': return <ElectricityIcon />;
      case 'water': return <WaterIcon />;
      case 'sanitation': return <SanitationIcon />;
      default: return <OtherIcon />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'warning';
      case 'resolved': return 'success';
      case 'in progress': return 'info';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  if (loading) return (
    <Container sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '80vh',
      background: theme.palette.background.default
    }}>
      <CircularProgress size={60} thickness={4} sx={{ color: theme.palette.primary.main }} />
    </Container>
  );

  if (error) return (
    <Container sx={{
      py: 4,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      background: theme.palette.background.default
    }}>
      <Alert severity="error" sx={{
        mb: 3,
        width: '100%',
        maxWidth: 600,
        boxShadow: theme.shadows[2],
        borderRadius: 2
      }}>
        {error}
      </Alert>
      <Button
        variant="contained"
        onClick={fetchComplaints}
        sx={{
          px: 4,
          py: 1.5,
          fontWeight: 'bold',
          background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          '&:hover': {
            transform: 'translateY(-2px)'
          }
        }}
      >
        Retry
      </Button>
    </Container>
  );
 
  return (
    <ThemeProvider theme={cardTheme}>
      <Container
        maxWidth="lg"
        sx={{
          py: 4,
          background: theme.palette.background.default,
          minHeight: '100vh'
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            mb: 4,
            fontWeight: 'bold',
            color: theme.palette.text.primary,
            textAlign: isMobile ? 'center' : 'left',
            position: 'relative',
            '&:after': {
              content: '""',
              display: 'block',
              width: '100vw',
              height: '4px',
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              marginTop: '8px',
              borderRadius: '2px'
            }
          }}
        >
          All Complaints
        </Typography>

        <Grid container spacing={2}>
          {complaints.length === 0 ? (
            <Grid item xs={12}>
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 8,
                textAlign: 'center'
              }}>
                <img
                  src="/empty-state.svg"
                  alt="No complaints"
                  style={{ width: '200px', opacity: 0.7, marginBottom: '20px' }}
                />
                <Typography variant="h6" color="textSecondary">
                  No complaints found. Check back later!
                </Typography>
              </Box>
            </Grid>
          ) : (
            complaints.map((complaint) => (
              <Grid item xs={12} key={complaint._id}>
                <Card
                  elevation={2}
                  sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    borderLeft: `4px solid ${theme.palette.primary.main}`
                  }}
                >
                  <CardContent sx={{ p: isMobile ? 2 : 3 }}>
                    {/* Header Section */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 2,
                        flexDirection: isMobile ? 'column' : 'row',
                        gap: isMobile ? 2 : 0
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                            width: 48,
                            height: 48
                          }}
                        >
                          {getDepartmentIcon(complaint.department?.name)}
                        </Avatar>
                        <Box>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 'bold',
                              color: theme.palette.text.primary
                            }}
                          >
                            {complaint.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              fontFamily: 'monospace',
                              letterSpacing: 1
                            }}
                          >
                            #{complaint._id.toString().slice(-6).toUpperCase()}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={complaint.status}
                        color={getStatusColor(complaint.status)}
                        sx={{
                          fontWeight: 'bold',
                          fontSize: '0.75rem',
                          height: '28px',
                          minWidth: '100px'
                        }}
                      />
                    </Box>

                    <Divider sx={{ my: 2, borderColor: theme.palette.divider }} />

                    {/* Details Section */}
                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.05)
                          },
                          p: 1,
                          borderRadius: 1
                        }}
                        onClick={() => toggleExpandComplaint(complaint._id)}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.secondary
                          }}
                        >
                          Complaint Details
                        </Typography>
                        {expandedComplaints[complaint._id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </Box>

                      {expandedComplaints[complaint._id] && (
                        <Box sx={{ mt: 2 }}>
                          <Typography
                            variant="body1"
                            paragraph
                            sx={{
                              color: theme.palette.text.secondary,
                              lineHeight: 1.6
                            }}
                          >
                            {complaint.description}
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 1.5,
                              mb: 2,
                              '& .MuiChip-root': {
                                borderRadius: '6px',
                                borderWidth: '1.5px'
                              }
                            }}
                          >
                            <Tooltip title="Location">
                              <Chip
                                icon={<LocationIcon fontSize="small" />}
                                label={complaint.location || 'No location'}
                                variant="outlined"
                                size="small"
                                sx={{
                                  '& .MuiChip-icon': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="Department">
                              <Chip
                                icon={<DepartmentIcon fontSize="small" />}
                                label={complaint.department?.name || 'No department'}
                                variant="outlined"
                                size="small"
                                sx={{
                                  '& .MuiChip-icon': {
                                    color: theme.palette.secondary.main
                                  }
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="Assigned Officer">
                              <Chip
                                icon={<OfficerIcon fontSize="small" />}
                                label={complaint.assignedOfficer?.name || 'Unassigned'}
                                variant="outlined"
                                size="small"
                              />
                            </Tooltip>
                            <Tooltip title="Date Created">
                              <Chip
                                icon={<DateIcon fontSize="small" />}
                                label={format(new Date(complaint.createdAt), 'PP')}
                                variant="outlined"
                                size="small"
                              />
                            </Tooltip>
                          </Box>
                        </Box>
                      )}
                    </Box>

                    {/* Media Section - Show only first media item */}
                    {complaint.media?.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          mb: 1
                        }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 600,
                              color: theme.palette.text.secondary,
                              display: 'flex',
                              alignItems: 'center'
                            }}
                          >
                            Attachments
                          </Typography>

                        </Box>

                        {/* <Box  style={{width:"50vh",borderRadius:"10px",overflow:"hidden"}}>
                          {renderSingleMedia(complaint.media[0], complaint._id)}{complaint.media.length > 1 && (
                            <Button
                              startIcon={<CollectionsIcon />}
                              size="small"
                              onClick={() => {
                                setPreviewMedia(complaint.media[0]);
                                setCurrentMediaIndex(0);
                              }}
                              sx={{
                                textTransform: 'none',
                                color: theme.palette.primary.main
                              }}
                              style={{position:"relative",zIndex:"1000",top:"-80px",left:"80px"}}
                            >
                              View all ({complaint.media.length})
                            </Button>
                          )}
                        </Box> */}
                        <Box style={{
                          width: "50vh",
                          borderRadius: "10px",
                          overflow: "hidden",
                          position: "relative"
                        }}>
                          {renderSingleMedia(complaint.media[0], complaint._id)}
                          {complaint.media.length > 1 && (
                            <Button
                              startIcon={<CollectionsIcon />}
                              size="small"
                              onClick={() => {
                                setPreviewMedia(complaint.media[0]);
                                setCurrentMediaIndex(0);
                              }}
                              sx={{
                                textTransform: 'none',
                                color: 'white',
                                backgroundColor: 'rgba(20, 96, 162, 0.7)',
                                '&:hover': {
                                  backgroundColor: 'rgba(20, 96, 162, 0.9)'
                                },
                                position: "absolute",
                                bottom: "16px",
                                right: "16px",
                                zIndex: 1000,
                                backdropFilter: 'blur(4px)',
                                borderRadius: '20px',
                                padding: '4px 12px',
                                fontSize: '0.75rem',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                                transition: 'all 0.3s ease',
                                '& .MuiButton-startIcon': {
                                  marginRight: '4px',
                                  '& svg': {
                                    fontSize: '1rem'
                                  }
                                }
                              }}
                            >
                              View all ({complaint.media.length})
                            </Button>
                          )}
                        </Box>
                      </Box>
                    )}

                    <Divider sx={{ my: 2, borderColor: theme.palette.divider }} />

                    {/* Actions Section */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 1
                      }}
                    >
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          startIcon={
                            <Badge
                              badgeContent={complaint.likeCount}
                              color="primary"
                              max={999}
                            >
                              <LikeIcon
                                color={complaint.likedByUser ? 'primary' : 'inherit'}
                                sx={{
                                  transition: 'transform 0.2s',
                                  transform: complaint.likedByUser ? 'scale(1.2)' : 'scale(1)'
                                }}
                              />
                            </Badge>
                          }
                          onClick={() => handleLike(complaint._id)}
                          variant={complaint.likedByUser ? 'contained' : 'outlined'}
                          size="small"
                          sx={{
                            '&:hover': {
                              backgroundColor: complaint.likedByUser
                                ? alpha(theme.palette.primary.main, 0.9)
                                : alpha(theme.palette.primary.main, 0.1)
                            }
                          }}
                        >
                          {isMobile ? '' : 'Like'}
                        </Button>
                        <Button
                          startIcon={
                            <Badge
                              badgeContent={complaint.commentCount}
                              color="primary"
                              max={999}
                            >
                              <CommentIcon />
                            </Badge>
                          }
                          onClick={() => toggleComments(complaint._id)}
                          variant={visibleComments[complaint._id] ? 'contained' : 'outlined'}
                          size="small"
                          sx={{
                            '&:hover': {
                              backgroundColor: visibleComments[complaint._id]
                                ? alpha(theme.palette.primary.main, 0.9)
                                : alpha(theme.palette.primary.main, 0.1)
                            }
                          }}
                        >
                          {isMobile ? '' : 'Comments'}
                        </Button>
                      </Box>
                    </Box>

                    {/* Comments Section */}
                    {visibleComments[complaint._id] && (
                      <Box
                        sx={{
                          mt: 3,
                          animation: 'fadeIn 0.3s ease',
                          '@keyframes fadeIn': {
                            from: { opacity: 0, transform: 'translateY(10px)' },
                            to: { opacity: 1, transform: 'translateY(0)' }
                          }
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          gutterBottom
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.primary,
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          Comments
                          <Box
                            component="span"
                            sx={{
                              ml: 1,
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 10,
                              fontSize: '0.75rem'
                            }}
                          >
                            {complaint.commentCount}
                          </Box>
                        </Typography>

                        {complaint.comments.length > 0 ? (
                          <List
                            sx={{
                              maxHeight: 300,
                              overflow: 'auto',
                              mb: 2,
                              backgroundColor: alpha(theme.palette.primary.main, 0.03),
                              borderRadius: 2,
                              p: 1
                            }}
                          >
                            {complaint.comments.map((comment, index) => (
                              <ListItem
                                key={index}
                                sx={{
                                  py: 1,
                                  alignItems: 'flex-start',
                                  '&:hover': {
                                    backgroundColor: alpha(theme.palette.primary.main, 0.05)
                                  }
                                }}
                              >
                                <ListItemAvatar>
                                  <Avatar
                                    sx={{
                                      bgcolor: alpha(theme.palette.primary.main, 0.2),
                                      color: theme.palette.primary.main,
                                      width: 36,
                                      height: 36
                                    }}
                                  >
                                    {comment.author?.name?.[0]?.toUpperCase() || 'U'}
                                  </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                  primary={
                                    <Typography
                                      variant="subtitle2"
                                      sx={{ fontWeight: 600 }}
                                    >
                                      {comment.author?.name || 'Unknown User'}
                                    </Typography>
                                  }
                                  secondary={
                                    <>
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: theme.palette.text.primary,
                                          whiteSpace: 'pre-wrap',
                                          wordBreak: 'break-word'
                                        }}
                                      >
                                        {comment.content}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          display: 'block',
                                          mt: 0.5,
                                          color: theme.palette.text.secondary
                                        }}
                                      >
                                        {format(new Date(comment.createdAt), 'PPpp')}
                                      </Typography>
                                    </>
                                  }
                                  sx={{ my: 0 }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        ) : (
                          <Box
                            sx={{
                              mb: 2,
                              p: 2,
                              backgroundColor: alpha(theme.palette.primary.main, 0.03),
                              borderRadius: 2,
                              textAlign: 'center'
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <CommentIcon sx={{ mr: 1, fontSize: '1rem' }} />
                              No comments yet. Be the first to comment!
                            </Typography>
                          </Box>
                        )}

                        <Box
                          sx={{
                            display: 'flex',
                            gap: 1,
                            alignItems: 'center',
                            mt: 1
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 40,
                              height: 40,
                              bgcolor: alpha(theme.palette.primary.main, 0.2),
                              color: theme.palette.primary.main
                            }}
                          >
                            <PersonIcon fontSize="small" />
                          </Avatar>
                          <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            placeholder="Add a comment..."
                            value={newComments[complaint._id] || ''}
                            onChange={(e) => setNewComments(prev => ({
                              ...prev,
                              [complaint._id]: e.target.value
                            }))}
                            onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit(complaint._id)}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 20,
                                backgroundColor: alpha(theme.palette.primary.main, 0.05)
                              }
                            }}
                          />
                          <IconButton
                            onClick={() => handleCommentSubmit(complaint._id)}
                            disabled={!newComments[complaint._id]?.trim()}
                            color="primary"
                            sx={{
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.primary.main, 0.2)
                              },
                              '&:disabled': {
                                opacity: 0.5
                              }
                            }}
                          >
                            <SendIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          sx={{
            '& .MuiSnackbarContent-root': {
              borderRadius: '12px !important'
            }
          }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
            sx={{
              boxShadow: theme.shadows[4],
              borderRadius: '12px',
              alignItems: 'center'
            }}
            iconMapping={{
              success: <LikeIcon fontSize="inherit" />,
              error: <BrokenImageIcon fontSize="inherit" />,
              warning: <OtherIcon fontSize="inherit" />,
              info: <CommentIcon fontSize="inherit" />
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Media Preview Dialog with Carousel */}
        <Dialog
          open={!!previewMedia}
          onClose={() => setPreviewMedia(null)}
          maxWidth="md"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              backgroundColor: 'black',
              position: 'relative'
            }
          }}
        >
          {previewMedia && (
            <>
              <IconButton
                onClick={() => handlePrevMedia(complaints.find(c => c.media.some(m => m._id === previewMedia._id)))}
                sx={{
                  position: 'absolute',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 1,
                  backgroundColor: alpha(theme.palette.common.white, 0.2),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.common.white, 0.3)
                  }
                }}
              >
                <NavigateBeforeIcon sx={{ color: 'white', fontSize: 40 }} />
              </IconButton>

              <DialogContent sx={{
                p: 0,
                textAlign: 'center',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '80vh'
              }}>
                {previewMedia?.mimetype?.startsWith('image/') && (
                  <img
                    src={previewMedia.url || `${API_BASE_URL}/${previewMedia.path?.replace(/\\/g, '/')}`}
                    alt="Full image"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                )}
                {previewMedia?.mimetype?.startsWith('video/') && (
                  <video
                    src={previewMedia.url || `${API_BASE_URL}/${previewMedia.path?.replace(/\\/g, '/')}`}
                    controls
                    autoPlay
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%'
                    }}
                  />
                )}
              </DialogContent>

              <IconButton
                onClick={() => handleNextMedia(complaints.find(c => c.media.some(m => m._id === previewMedia._id)))}
                sx={{
                  position: 'absolute',
                  right: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 1,
                  backgroundColor: alpha(theme.palette.common.white, 0.2),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.common.white, 0.3)
                  }
                }}
              >
                <NavigateNextIcon sx={{ color: 'white', fontSize: 40 }} />
              </IconButton>

              <Box sx={{
                position: 'absolute',
                bottom: 16,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                gap: 1
              }}>
                {complaints.find(c => c.media.some(m => m._id === previewMedia._id))?.media.map((media, index) => (
                  <Box
                    key={media._id}
                    onClick={() => {
                      setPreviewMedia(media);
                      setCurrentMediaIndex(index);
                    }}
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: index === currentMediaIndex ? 'white' : alpha(theme.palette.common.white, 0.4),
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                  />
                ))}
              </Box>
            </>
          )}
        </Dialog>
      </Container>
    </ThemeProvider>
  );
};

export default ComplaintView;